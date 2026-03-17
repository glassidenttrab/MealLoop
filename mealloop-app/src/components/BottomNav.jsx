import React from 'react';

export default function BottomNav({ current, setScreen }) {
    return (
        <nav className="absolute bottom-0 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 pb-8 pt-3 px-6 z-30">
            <div className="flex justify-between items-center max-w-md mx-auto relative">
                <button
                    onClick={() => setScreen('Home')}
                    className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${current === 'Home' ? 'text-primary' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                    <span className={`material-symbols-outlined text-[28px] ${current === 'Home' ? 'font-variation-fill' : ''}`}>home</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
                </button>
                <button
                    onClick={() => setScreen('Recommendations')}
                    className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${current === 'Recommendations' ? 'text-primary' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                    <span className={`material-symbols-outlined text-[28px] ${current === 'Recommendations' ? 'font-variation-fill' : ''}`}>calendar_today</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Plan</span>
                </button>

                <div className="relative -top-8">
                    <button
                        onClick={() => setScreen('Camera')}
                        className="size-14 bg-primary text-white rounded-full shadow-lg shadow-primary/40 flex items-center justify-center ring-4 ring-white dark:ring-slate-950 hover:scale-105 transition-transform"
                    >
                        <span className="material-symbols-outlined text-[32px]">photo_camera</span>
                    </button>
                </div>

                <button
                    onClick={() => setScreen('Stats')}
                    className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${current === 'Stats' ? 'text-primary' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                    <span className={`material-symbols-outlined text-[28px] ${current === 'Stats' ? 'font-variation-fill' : ''}`}>insights</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Stats</span>
                </button>
                <button
                    onClick={() => setScreen('Profile')}
                    className={`flex flex-col items-center gap-1 cursor-pointer transition-colors ${current === 'Profile' ? 'text-primary' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                    <span className={`material-symbols-outlined text-[28px] ${current === 'Profile' ? 'font-variation-fill' : ''}`}>person</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider">Profile</span>
                </button>
            </div>
        </nav>
    );
}
