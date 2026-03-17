import React, { useState } from 'react';

export default function AINotifications({ setScreen }) {
    const [coachAlerts, setCoachAlerts] = useState(true);
    const [dailySummary, setDailySummary] = useState(false);
    const [fastingAlerts, setFastingAlerts] = useState(true);

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">AI Notifications</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1 space-y-6">
                <div className="bg-primary/5 p-6 rounded-3xl text-center border border-primary/20">
                    <span className="material-symbols-outlined text-[48px] text-primary mb-2">notifications_active</span>
                    <h2 className="text-xl font-bold text-primary mb-1">Your Virtual AI Coach</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 px-4">Set boundaries for when and how the AI Coach should interact with you during the day.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                    <div className="p-5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[18px]">support_agent</span> Proactive Coaching</span>
                            <div onClick={() => setCoachAlerts(!coachAlerts)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${coachAlerts ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${coachAlerts ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Receive gentle nudges if you're approaching your calorie limit.</p>
                    </div>

                    <div className="p-5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-bold flex items-center gap-2"><span className="material-symbols-outlined text-slate-500 text-[18px]">summarize</span> Daily Summary</span>
                            <div onClick={() => setDailySummary(!dailySummary)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${dailySummary ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dailySummary ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Get an end-of-day summary analysis on your dietary choices.</p>
                    </div>

                    <div className="p-5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-bold flex items-center gap-2"><span className="material-symbols-outlined text-warning text-[18px]">timer</span> Fasting Alerts</span>
                            <div onClick={() => setFastingAlerts(!fastingAlerts)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${fastingAlerts ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${fastingAlerts ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Alerts for when your fasting window opens and closes.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
