import React from 'react';

export default function Notifications({ setScreen }) {
    return (
        <div className="relative flex h-screen w-full flex-col overflow-hidden max-w-[430px] mx-auto bg-white dark:bg-slate-950 shadow-2xl">
            <header className="flex items-center px-6 pt-12 pb-4 bg-white dark:bg-slate-950 sticky top-0 z-10 gap-4">
                <button onClick={() => setScreen('Home')} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1 className="text-xl font-bold leading-none">Notifications</h1>
            </header>

            <main className="flex-1 overflow-y-auto px-5 space-y-4 pb-24 pt-4">
                <div className="bg-primary/10 p-4 rounded-2xl flex gap-4">
                    <div className="size-10 rounded-full bg-primary flex items-center justify-center text-white shrink-0">
                        <span className="material-symbols-outlined">notifications_active</span>
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">Meal Log Reminder</h3>
                        <p className="text-xs text-slate-500 mt-1">Don't forget to log your lunch! AI is waiting to analyze it.</p>
                        <p className="text-[10px] text-slate-400 mt-2">10 mins ago</p>
                    </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl flex gap-4">
                    <div className="size-10 rounded-full bg-success/20 text-success flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined">emoji_events</span>
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">Target Reached!</h3>
                        <p className="text-xs text-slate-500 mt-1">You hit your protein target for the day. Great job!</p>
                        <p className="text-[10px] text-slate-400 mt-2">2 hours ago</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
