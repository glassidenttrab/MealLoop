import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Home({ setScreen }) {
  const { t, language } = useLanguage();
  const [user, setUser] = useState(null);
  const [mealLogs, setMealLogs] = useState([]);
  const [metabolic, setMetabolic] = useState({ age: 30, height: 175, weight: 70, gender: 'male' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        setUser(user);
        // Fetch metabolic settings
        const fetchMetabolic = async () => {
          try {
            const docRef = doc(db, 'users', user.uid, 'settings', 'metabolic');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              setMetabolic(docSnap.data());
            }
          } catch (error) {
            console.error("Error fetching metabolic settings:", error);
          }
        };
        fetchMetabolic();

        // Fetch meal logs
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const q = query(
          collection(db, "users", user.uid, "mealLogs"),
          orderBy("timestamp", "desc"),
          limit(20)
        );
        const unsubscribeLogs = onSnapshot(q, (snapshot) => {
          const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setMealLogs(logs);
          setLoading(false);
        }, (error) => {
          console.error("Error fetching meal logs:", error);
          setLoading(false);
        });
        return () => unsubscribeLogs();
      } else {
        setLoading(false);
        setScreen('Auth');
      }
    });
    return () => unsubscribeAuth();
  }, [setScreen]);

  // Calculate only today's calories if needed, or total from the last 20? 
  // Usually dashboard shows today's progress.
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayKcal = mealLogs
    .filter(log => {
        if (!log.timestamp) return false;
        const d = log.timestamp.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
        return d >= today;
    })
    .reduce((sum, log) => sum + (log.totalKcal || 0), 0);

  const tdee = Math.round(10 * metabolic.weight + 6.25 * metabolic.height - 5 * metabolic.age + (metabolic.gender === 'male' ? 5 : -161) + 400);
  const progress = Math.min((todayKcal / tdee) * 100, 100);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">{t('common.loading')}</div>;

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 items-center max-w-[430px] mx-auto shadow-2xl pb-24 transition-colors duration-500 overflow-x-hidden relative">
      <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none"></div>

      <header className="w-full p-6 flex justify-between items-center z-10">
        <div className="space-y-0.5">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">
            {new Date().toLocaleDateString(language === 'kr' ? 'ko-KR' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {t('home.greeting').replace('{name}', user?.displayName || 'User')}
          </h1>
        </div>
        <button onClick={() => setScreen('Profile')} className="size-12 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-[28px] font-light">person</span>
        </button>
      </header>

      <div className="w-full px-6 py-4 z-10">
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-[40px] p-8 shadow-sm border border-white dark:border-slate-800 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <span className="material-symbols-outlined text-[120px] text-primary">analytics</span>
          </div>

          <div className="flex flex-col items-center justify-center relative">
            <div className="relative size-64 flex items-center justify-center">
              <svg className="size-full -rotate-90 transform">
                <circle cx="128" cy="128" r="110" stroke="currentColor" strokeWidth="24" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                <circle 
                  cx="128" cy="128" r="110" 
                  stroke="currentColor" strokeWidth="24" fill="transparent" 
                  strokeDasharray={2 * Math.PI * 110} 
                  strokeDashoffset={2 * Math.PI * 110 * (1 - progress / 100)} 
                  strokeLinecap="round" 
                  className="text-primary transition-all duration-1000 ease-out" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('home.remaining')}</p>
                <h3 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{Math.max(tdee - todayKcal, 0)}</h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">/ {tdee} {t('home.kcal')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 mt-8 w-full">
              <div className="text-center space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('home.consumed')}</p>
                <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{todayKcal} <span className="text-[10px] text-slate-400">kcal</span></p>
              </div>
              <div className="text-center space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('home.dailyGoal')}</p>
                <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{tdee} <span className="text-[10px] text-slate-400">kcal</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-6 grid grid-cols-1 gap-4 z-10 mt-2">
        <button onClick={() => setScreen('Camera')} className="w-full bg-primary hover:bg-primary-dark text-white p-6 rounded-[32px] font-black shadow-xl shadow-primary/25 active:scale-[0.98] transition-all flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="size-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <span className="material-symbols-outlined text-[32px]">photo_camera</span>
            </div>
            <div className="text-left">
              <h4 className="text-lg leading-tight">{t('home.scanMeal')}</h4>
              <p className="text-[10px] font-medium text-white/70 uppercase tracking-wider">AI Vision Recognition</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-3xl group-hover:translate-x-1 transition-transform">arrow_forward</span>
        </button>
      </div>

      <div className="w-full px-6 mt-8 space-y-4 z-10">
        <div className="flex justify-between items-end px-2">
          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">{t('home.recentMeals')}</h3>
          <button className="text-[10px] font-black text-primary uppercase tracking-widest">View All</button>
        </div>

        <div className="space-y-3">
          {mealLogs.length === 0 ? (
            <div className="p-12 text-center bg-white/40 dark:bg-slate-900/40 rounded-[32px] border border-dashed border-slate-200 dark:border-slate-800">
              <span className="material-symbols-outlined text-slate-300 dark:text-slate-700 text-4xl mb-2">fastfood</span>
              <p className="text-xs font-bold text-slate-400">{t('home.noMeals')}</p>
            </div>
          ) : (
            mealLogs.map((log) => (
              <div key={log.id} className="bg-white dark:bg-slate-900 p-5 rounded-[28px] shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 group hover:border-primary/30 transition-colors">
                <div className="size-14 bg-slate-50 dark:bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center text-slate-300">
                  {log.photoUrl && log.photoUrl !== 'simulated_photo_url' ? (
                    <img src={log.photoUrl} alt="Meal" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-[24px]">restaurant</span>
                  )}
                </div>
                <div className="flex-1">
                  <h5 className="text-sm font-black text-slate-800 dark:text-slate-200">{log.items?.[0]?.name || 'Meal'}</h5>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-primary tracking-tight">{log.totalKcal} <span className="text-[10px] font-bold opacity-70">{t('home.kcal')}</span></p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
