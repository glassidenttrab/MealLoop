import React, { useState, useEffect } from 'react';
import BottomNav from './BottomNav';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useLanguage } from '../contexts/LanguageContext';

export default function Profile({ setScreen, toggleDarkMode, isDarkMode }) {
    const { t, language, setLanguage } = useLanguage();
    const [userName, setUserName] = useState("User");
    const [userPhoto, setUserPhoto] = useState(null);
    const [userEmail, setUserEmail] = useState("");
    const [biometricEnabled, setBiometricEnabled] = useState(true);
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        if (auth.currentUser) {
            setUserName(auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || "User");
            setUserPhoto(auth.currentUser.photoURL);
            setUserEmail(auth.currentUser.email || "");
        }
    }, []);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
            setScreen('Auth');
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    const toggleLanguage = () => {
        setLanguage(language === 'kr' ? 'en' : 'kr');
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden max-w-[430px] mx-auto shadow-2xl bg-white dark:bg-slate-950 transition-colors duration-300">
            {/* Header */}
            <div className="flex items-center bg-white dark:bg-slate-950 p-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors">
                <div className="text-primary flex size-10 shrink-0 items-center justify-center cursor-pointer" onClick={() => setScreen('Home')}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </div>
                <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight flex-1 text-center">{t('profile.title')}</h2>
                <div className="flex size-10 items-center justify-end">
                    <button className="flex items-center justify-center text-slate-600 dark:text-slate-400">
                        <span className="material-symbols-outlined">settings</span>
                    </button>
                </div>
            </div>

            {/* Profile Section */}
            <div className="flex p-6 flex-col items-center gap-4">
                <div className="relative">
                    {userPhoto ? (
                        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-28 border-4 border-primary/10 shadow-lg" style={{ backgroundImage: `url("${userPhoto}")` }}></div>
                    ) : (
                        <div className="bg-slate-100 dark:bg-slate-800 flex items-center justify-center aspect-square rounded-full size-28 border-4 border-primary/10 shadow-lg">
                            <span className="material-symbols-outlined text-[40px] text-slate-400">person</span>
                        </div>
                    )}
                    <div className="absolute bottom-1 right-1 bg-primary text-white p-1 rounded-full border-2 border-white dark:border-slate-950">
                        <span className="material-symbols-outlined text-[14px]">edit</span>
                    </div>
                </div>
                <div className="flex flex-col items-center text-center">
                    <p className="text-slate-900 dark:text-slate-100 text-2xl font-bold">{userName}</p>
                    {userEmail && <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{userEmail}</p>}
                    <div className="flex items-center gap-2 mt-2 px-3 py-1 bg-primary/10 rounded-full">
                        <span className="material-symbols-outlined text-primary text-sm">fitness_center</span>
                        <p className="text-primary text-xs font-semibold uppercase tracking-wider">Weight Management</p>
                    </div>
                </div>
            </div>

            {/* Language Switcher Section */}
            <div className="px-4 pb-4">
               <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between group overflow-hidden relative">
                    <div className="flex items-center gap-3 relative z-10">
                        <div className="size-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-primary shadow-sm">
                            <span className="material-symbols-outlined">language</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{t('profile.language')}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-widest">{language === 'kr' ? '한국어 (Korean)' : 'English'}</p>
                        </div>
                    </div>
                    <button 
                        onClick={toggleLanguage}
                        className="relative z-10 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-primary hover:bg-primary hover:text-white transition-all active:scale-95"
                    >
                        {language === 'kr' ? 'Switch to English' : '한국어로 변경'}
                    </button>
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
               </div>
            </div>

            {/* List Menu Sections */}
            <div className="flex flex-col px-4 gap-6 pb-24">
                {/* Account Section */}
                <div>
                    <h3 className="text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-[0.1em] px-1 mb-2">Personal Information</h3>
                    <div className="bg-white dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <button onClick={() => setScreen('ProfileDetails')} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer">
                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                <span className="material-symbols-outlined text-primary">person</span>
                                <span className="text-sm font-medium">Profile Details</span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                        <button onClick={() => setScreen('MetabolicStats')} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer">
                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                <span className="material-symbols-outlined text-primary">monitoring</span>
                                <span className="text-sm font-medium">{t('profile.metabolicStats')}</span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                        <button onClick={() => setScreen('DietaryPreferences')} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer">
                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                <span className="material-symbols-outlined text-primary">restaurant</span>
                                <span className="text-sm font-medium">{t('profile.dietaryPreferences')}</span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                    </div>
                </div>

                {/* AI & Display Section */}
                <div>
                    <h3 className="text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-[0.1em] px-1 mb-2">AI & Display</h3>
                    <div className="bg-white dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                        <button onClick={() => setScreen('VisionData')} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer">
                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                <span className="material-symbols-outlined text-primary">face_retouching_natural</span>
                                <span className="text-sm font-medium">{t('profile.visionData')}</span>
                            </div>
                            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer" onClick={toggleDarkMode}>
                            <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                                <span className="material-symbols-outlined text-primary">{isDarkMode ? 'dark_mode' : 'light_mode'}</span>
                                <span className="text-sm font-medium">{t('profile.darkMode')}</span>
                            </div>
                            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isDarkMode ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Danger Zone */}
                <button onClick={handleSignOut} className="w-full flex items-center justify-center gap-2 p-4 text-rose-500 font-bold text-sm bg-rose-50 dark:bg-rose-950/20 rounded-xl border border-rose-100 dark:border-rose-900/50 transition-colors hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer mb-10">
                    <span className="material-symbols-outlined text-sm">logout</span>
                    {t('profile.signOut')}
                </button>
            </div>

            {/* Bottom Navigation */}
            <BottomNav activeTab="Profile" setScreen={setScreen} />
            
            {/* Modal Popup Overlay */}
            {activeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm shadow-2xl transition-opacity" onClick={() => setActiveModal(null)}>
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{activeModal}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
                            {t('common.loading')}
                        </p>
                        <button
                            onClick={() => setActiveModal(null)}
                            className="w-full py-3 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold rounded-xl active:scale-95 transition-transform"
                        >
                            {t('common.back')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
