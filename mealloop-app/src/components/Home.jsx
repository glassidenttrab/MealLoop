import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import BottomNav from './BottomNav';
import { motion } from 'framer-motion';

export default function Home({ setScreen }) {
    const [totalCalories, setTotalCalories] = useState(0);
    const [recentMeal, setRecentMeal] = useState(null);
    const [userName, setUserName] = useState("Alex Rivera");
    const [userPhoto, setUserPhoto] = useState(null);
    const [goal, setGoal] = useState(2200);

    useEffect(() => {
        // Handle user profile
        if (auth.currentUser) {
            setUserName(auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || "Guest");
            setUserPhoto(auth.currentUser.photoURL);
        }

        const fetchMealsAndSettings = async () => {
            try {
                const uid = auth.currentUser ? auth.currentUser.uid : "anonymous_user";

                // Fetch settings
                const docRef = doc(db, 'users', uid, 'settings', 'metabolic');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    const age = data.age || 30;
                    const height = data.height || 175;
                    const weight = data.weight || 70;
                    const gender = data.gender || 'male';
                    const tdee = Math.round(10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161) + 400);
                    setGoal(tdee);
                }

                // Fetch meals
                const q = query(
                    collection(db, "users", uid, "mealLogs"),
                    orderBy("timestamp", "desc"),
                    limit(10) // fetch recent 10 logs
                );

                const querySnapshot = await getDocs(q);
                let sumCal = 0;
                let latest = null;

                querySnapshot.forEach((d) => {
                    const data = d.data();
                    if (!latest) latest = data; // the first one is the most recent
                    sumCal += (data.totalKcal || 0);
                });

                setTotalCalories(sumCal);
                if (latest) setRecentMeal(latest);

            } catch (error) {
                console.error("Error fetching meal logs and settings:", error);
            }
        };

        fetchMealsAndSettings();
    }, []);


    const curCal = totalCalories > 0 ? totalCalories : 0;
    const remaining = goal - curCal;

    // Core Donut calculation (cap at 100% so it doesn't break the circle)
    const donutPct = Math.min(1, curCal / goal);
    const dashOffset = 502.6 - (502.6 * donutPct);

    // AI Simulated Macros based on total calories
    const proteinGoal = 140;
    const carbsGoal = 220;
    const fatsGoal = 70;

    const proteinCons = Math.round((curCal * 0.3) / 4);
    const carbsCons = Math.round((curCal * 0.45) / 4);
    const fatsCons = Math.round((curCal * 0.25) / 9);

    const proteinPct = Math.min(100, Math.round((proteinCons / proteinGoal) * 100)) || 0;
    const carbsPct = Math.min(100, Math.round((carbsCons / carbsGoal) * 100)) || 0;
    const fatsPct = Math.min(100, Math.round((fatsCons / fatsGoal) * 100)) || 0;

    const proteinOffset = 150.8 - (150.8 * (proteinPct / 100));
    const carbsOffset = 150.8 - (150.8 * (carbsPct / 100));
    const fatsOffset = 150.8 - (150.8 * (fatsPct / 100));

    // Animation container variants
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 15 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="relative flex h-screen w-full flex-col overflow-hidden max-w-[430px] mx-auto bg-white dark:bg-slate-950 shadow-2xl">
            {/*  Top Navigation Bar  */}
            <header className="flex items-center justify-between px-6 pt-12 pb-4 bg-white dark:bg-slate-950 sticky top-0 z-10 transition-colors">
                <div className="flex items-center gap-3">
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="size-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20"
                    >
                        {userPhoto ? (
                            <img src={userPhoto} alt="User Profile" onClick={() => setScreen("Profile")} className="w-full h-full object-cover cursor-pointer" />
                        ) : (
                            <span onClick={() => setScreen("Profile")} className="material-symbols-outlined text-slate-400 cursor-pointer">person</span>
                        )}
                    </motion.div>
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-tight">Good morning,</p>
                        <h1 className="text-lg font-extrabold leading-none text-slate-900 dark:text-white">{userName}</h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300" onClick={() => setScreen("Notifications")}><span className="material-symbols-outlined text-[24px]">notifications</span></button>
                </div>
            </header>
            {/*  Scrollable Content Area  */}
            <main className="flex-1 overflow-y-auto px-5 space-y-6 pb-24 scroll-smooth">
                <motion.div 
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="space-y-6"
                >
                    {/*  AI Coaching Message  */}
                    <motion.div variants={item} className="relative mt-2">
                        <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 rounded-3xl p-5 flex gap-4 items-start">
                            <div className="shrink-0 size-11 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                                <span className="material-symbols-outlined">smart_toy</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-sm font-bold text-primary italic uppercase tracking-wider">AI Health Coach</h3>
                                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                                        {recentMeal ? 'Recent' : 'Now'}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                                    {recentMeal ? (
                                        <>
                                            I detected <span className="font-bold text-primary">{recentMeal.items?.[0]?.name}</span> ({recentMeal.totalKcal || 0} kcal) in your last photo!
                                            You have <span className="font-bold">{remaining > 0 ? remaining : 0} kcal</span> left for today. Keep it up!
                                        </>
                                    ) : (
                                        "No meals logged today. Hit the camera button below to snap your first meal!"
                                    )}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/*  Central Calorie Donut Chart  */}
                    <motion.section variants={item} className="bg-white dark:bg-slate-900/50 rounded-[2.5rem] p-7 shadow-xl shadow-slate-200/20 dark:shadow-none border border-slate-100 dark:border-slate-800 transition-all">
                        <div className="flex flex-col items-center">
                            <div className="relative flex items-center justify-center">
                                {/*  Background Circle  */}
                                <svg className="size-52 -rotate-90">
                                    <circle className="text-slate-100 dark:text-slate-800" cx="104" cy="104" fill="transparent" r="88" stroke="currentColor" strokeWidth="14"></circle>
                                    <motion.circle 
                                        initial={{ strokeDashoffset: 552.9 }}
                                        animate={{ strokeDashoffset: 552.9 - (552.9 * donutPct) }}
                                        transition={{ duration: 1.5, ease: "circOut" }}
                                        className="text-primary" cx="104" cy="104" fill="transparent" r="88" stroke="currentColor" strokeDasharray="552.9" strokeLinecap="round" strokeWidth="14"
                                    ></motion.circle>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <motion.span 
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="text-4xl font-black text-slate-900 dark:text-white"
                                    >
                                        {remaining > 0 ? remaining : 0}
                                    </motion.span>
                                    <span className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">kcal left</span>
                                    <div className="mt-2 h-px w-14 bg-slate-200 dark:bg-slate-700"></div>
                                    <span className="text-[10px] text-slate-400 mt-2 font-medium tracking-tight">Goal: {goal} | Eaten: {totalCalories}</span>
                                </div>
                            </div>
                            {/*  Macro Rings  */}
                            <div className="grid grid-cols-3 gap-6 mt-10 w-full px-2">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="relative size-16 flex items-center justify-center">
                                        <svg className="size-full -rotate-90">
                                            <circle className="text-slate-100 dark:text-slate-800" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeWidth="5"></circle>
                                            <motion.circle 
                                                initial={{ strokeDashoffset: 175.9 }}
                                                animate={{ strokeDashoffset: 175.9 - (175.9 * (proteinPct / 100)) }}
                                                transition={{ duration: 1.2, delay: 0.2 }}
                                                className="text-success" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeDasharray="175.9" strokeLinecap="round" strokeWidth="5"
                                            ></motion.circle>
                                        </svg>
                                        <span className="absolute text-[11px] font-black text-slate-900 dark:text-white">{proteinPct}%</span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Protein</p>
                                        <p className="text-xs font-bold mt-0.5">{proteinCons}g</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center gap-3">
                                    <div className="relative size-16 flex items-center justify-center">
                                        <svg className="size-full -rotate-90">
                                            <circle className="text-slate-100 dark:text-slate-800" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeWidth="5"></circle>
                                            <motion.circle 
                                                initial={{ strokeDashoffset: 175.9 }}
                                                animate={{ strokeDashoffset: 175.9 - (175.9 * (carbsPct / 100)) }}
                                                transition={{ duration: 1.2, delay: 0.3 }}
                                                className="text-warning" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeDasharray="175.9" strokeLinecap="round" strokeWidth="5"
                                            ></motion.circle>
                                        </svg>
                                        <span className="absolute text-[11px] font-black text-slate-900 dark:text-white">{carbsPct}%</span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Carbs</p>
                                        <p className="text-xs font-bold mt-0.5">{carbsCons}g</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center gap-3">
                                    <div className="relative size-16 flex items-center justify-center">
                                        <svg className="size-full -rotate-90">
                                            <circle className="text-slate-100 dark:text-slate-800" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeWidth="5"></circle>
                                            <motion.circle 
                                                initial={{ strokeDashoffset: 175.9 }}
                                                animate={{ strokeDashoffset: 175.9 - (175.9 * (fatsPct / 100)) }}
                                                transition={{ duration: 1.2, delay: 0.4 }}
                                                className="text-danger" cx="32" cy="32" fill="transparent" r="28" stroke="currentColor" strokeDasharray="175.9" strokeLinecap="round" strokeWidth="5"
                                            ></motion.circle>
                                        </svg>
                                        <span className="absolute text-[11px] font-black text-slate-900 dark:text-white">{fatsPct}%</span>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fats</p>
                                        <p className="text-xs font-bold mt-0.5">{fatsCons}g</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.section>

                    {/*  Weekly Progress Weight  */}
                    <motion.section variants={item} className="space-y-4">
                        <div className="flex justify-between items-end px-1">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white">Weekly Progress</h3>
                            <span className="text-[10px] font-black bg-success/10 text-success px-2 py-1 rounded-full uppercase tracking-tighter">-1.2 kg this week</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900/50 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:border-primary/20">
                            <div className="flex justify-between items-baseline mb-5">
                                <span className="text-3xl font-black tracking-tighter italic text-slate-900 dark:text-white">74.5<span className="text-sm font-normal not-italic text-slate-500 ml-1">kg</span></span>
                                <div className="flex gap-1.5">
                                    <div className="size-2 rounded-full bg-primary/20 animate-pulse"></div>
                                    <div className="size-2 rounded-full bg-primary shadow-lg shadow-primary/50"></div>
                                </div>
                            </div>
                            <div className="h-24 w-full relative">
                                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 100">
                                    <motion.path 
                                        initial={{ pathLength: 0, opacity: 0 }}
                                        animate={{ pathLength: 1, opacity: 1 }}
                                        transition={{ duration: 2, ease: "easeInOut" }}
                                        d="M0 80 Q 50 70, 100 75 T 200 60 T 300 40 T 400 30" fill="transparent" stroke="url(#lineGradient)" strokeLinecap="round" strokeWidth="6"
                                    ></motion.path>
                                    <defs>
                                        <linearGradient id="lineGradient" x1="0%" x2="100%" y1="0%" y2="0%">
                                            <stop offset="0%" style={{ stopColor: '#137fec', stopOpacity: '0.2' }}></stop>
                                            <stop offset="100%" style={{ stopColor: '#137fec', stopOpacity: '1' }}></stop>
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="flex justify-between mt-3 px-1 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                                </div>
                            </div>
                        </div>
                    </motion.section>

                    {/*  Health Widgets Grid  */}
                    <motion.section variants={item} className="grid grid-cols-2 gap-4 pb-4">
                        {[
                            { icon: 'accessibility_new', color: 'blue', label: 'Body', value: '22.4', unit: 'BMI' },
                            { icon: 'restaurant', color: 'green', label: 'Diet', value: 'Clean', unit: 'Status' },
                            { icon: 'fitness_center', color: 'orange', label: 'Exercise', value: '45', unit: 'min' },
                            { icon: 'water_drop', color: 'cyan', label: 'Water', value: '1.8', unit: 'L' }
                        ].map((widget, i) => (
                            <motion.div 
                                key={i}
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                className={`bg-${widget.color}-50 dark:bg-${widget.color}-900/10 p-5 rounded-[2rem] border border-${widget.color}-100 dark:border-${widget.color}-800/30 transition-all cursor-pointer`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className={`size-10 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-${widget.color}-500 shadow-sm`}>
                                        <span className="material-symbols-outlined">{widget.icon}</span>
                                    </div>
                                    <span className="material-symbols-outlined text-slate-400 text-sm">more_horiz</span>
                                </div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{widget.label}</p>
                                <p className="text-xl font-black mt-1 text-slate-900 dark:text-white">{widget.value} <span className="text-[10px] font-bold text-slate-500 uppercase ml-0.5">{widget.unit}</span></p>
                            </motion.div>
                        ))}
                    </motion.section>
                </motion.div>
            </main>
            {/*  Bottom Navigation Bar  */}
            <BottomNav current="Home" setScreen={setScreen} />
            {/*  Status Bar Placeholder (iOS Style)  */}
            <div className="absolute top-0 w-full h-12 flex justify-between items-center px-8 z-20 pointer-events-none text-slate-900 dark:text-white/50">
                <span className="text-xs font-black tracking-tighter">9:41</span>
                <div className="flex gap-1.5 items-center">
                    <span className="material-symbols-outlined text-[16px]">signal_cellular_alt</span>
                    <span className="material-symbols-outlined text-[16px]">wifi</span>
                    <span className="material-symbols-outlined text-[16px] rotate-90">battery_full</span>
                </div>
            </div>
        </div>
    );
}
