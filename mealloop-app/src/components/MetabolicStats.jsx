import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function MetabolicStats({ setScreen }) {
    const { t } = useLanguage();
    const [age, setAge] = useState(30);
    const [height, setHeight] = useState(175);
    const [weight, setWeight] = useState(70);
    const [gender, setGender] = useState('male');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            if (auth.currentUser) {
                try {
                    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'metabolic');
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        if (data.age) setAge(data.age);
                        if (data.height) setHeight(data.height);
                        if (data.weight) setWeight(data.weight);
                        if (data.gender) setGender(data.gender);
                    }
                } catch (error) {
                    console.error("Error fetching settings:", error);
                }
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        if (!auth.currentUser) return;
        setSaving(true);
        try {
            const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'metabolic');
            await setDoc(docRef, { age, height, weight, gender }, { merge: true });
            setScreen('Profile');
        } catch (error) {
            console.error("Error saving settings:", error);
        }
        setSaving(false);
    };

    const handleHealthSync = async () => {
        setSyncing(true);
        setSyncMessage('');
        
        // Simulate health data fetch (Apple Health / Google Fit)
        setTimeout(() => {
            // Mock data from health apps
            setWeight(72.5);
            setHeight(178.2);
            setAge(28);
            setGender('male');
            
            setSyncing(false);
            setSyncMessage(t('metabolic.syncSuccess'));
            
            // Clear message after 3 seconds
            setTimeout(() => setSyncMessage(''), 3000);
        }, 2000);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">{t('common.loading')}</div>;

    const tdee = Math.round(10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161) + 400);

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl transition-colors">
            <header className="flex items-center p-4 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center text-slate-900 dark:text-white">{t('metabolic.title')}</h1>
                <div className="w-6"></div>
            </header>

            <main className="p-6 flex-1 space-y-6">
                <div className="bg-primary/5 p-6 rounded-3xl border border-primary/20 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary/10"></div>
                    <p className="text-sm font-bold text-primary uppercase tracking-wider mb-2">{t('metabolic.tdeeTitle')}</p>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white">{tdee} <span className="text-base font-normal text-slate-500">{t('metabolic.kcalDay')}</span></h2>
                    <p className="text-xs text-slate-500 mt-2">{t('metabolic.equation')}</p>
                </div>

                {/* Health Sync Card */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <span className="material-symbols-outlined">health_and_safety</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t('metabolic.syncHealth')}</h4>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Apple Health / Google Fit</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleHealthSync}
                            disabled={syncing}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 ${syncing ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-primary text-white shadow-lg shadow-primary/20'}`}
                        >
                            {syncing ? t('metabolic.syncing') : t('common.sync')}
                        </button>
                    </div>
                    
                    <AnimatePresence>
                        {syncMessage && (
                            <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/30 p-3 rounded-xl flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-emerald-500 text-sm">check_circle</span>
                                <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{syncMessage}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4 transition-colors">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('metabolic.sex')}</label>
                        <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-slate-900 dark:text-slate-100">
                            <option value="male">{t('metabolic.male')}</option>
                            <option value="female">{t('metabolic.female')}</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.age')}
                            <span className="text-primary font-black">{age} {t('metabolic.yrs')}</span>
                        </label>
                        <input type="range" min="15" max="100" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none cursor-pointer" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.height')}
                            <span className="text-primary font-black">{height} {t('metabolic.cm')}</span>
                        </label>
                        <input type="range" min="100" max="250" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none cursor-pointer" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.weight')}
                            <span className="text-primary font-black">{weight} {t('metabolic.kg')}</span>
                        </label>
                        <input type="range" min="30" max="200" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none cursor-pointer" />
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <button onClick={handleSave} disabled={saving || syncing} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black text-sm active:scale-95 transition-all shadow-xl shadow-slate-200 dark:shadow-none disabled:opacity-50">
                        {saving ? t('common.saving') : t('common.saveUpdates')}
                    </button>
                </div>
            </main>
        </div>
    );
}
