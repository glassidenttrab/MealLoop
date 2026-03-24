import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export default function BottomNav({ activeTab, setScreen }) {
    const { t } = useLanguage();

    const navItems = [
        { id: 'Home', icon: 'home', label: t('nav.home') },
        { id: 'Stats', icon: 'bar_chart', label: t('nav.stats') },
        { id: 'Recommendations', icon: 'explore', label: t('nav.recommend') },
        { id: 'Profile', icon: 'person', label: t('nav.profile') }
    ];

    return (
        <nav className="fixed bottom-0 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 pb-8 pt-3 px-6 z-30 max-w-[430px]">
            <div className="flex justify-between items-center max-w-md mx-auto relative">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setScreen(item.id)}
                        className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === item.id
                                ? 'text-primary scale-110'
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                            }`}
                    >
                        <span className={`material-symbols-outlined text-[28px] ${activeTab === item.id ? 'font-variation-fill' : ''}`}>
                            {item.icon}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
}
