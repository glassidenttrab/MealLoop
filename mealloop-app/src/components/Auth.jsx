import React, { useState } from 'react';
import { auth, db, googleProvider, facebookProvider } from '../firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function Auth({ setScreen }) {
    const { t } = useLanguage();
    const [isSignUp, setIsSignUp] = useState(false);
    const [isResetMode, setIsResetMode] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [resetMsg, setResetMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const initializeUserData = async (user) => {
        try {
            const metRef = doc(db, 'users', user.uid, 'settings', 'metabolic');
            const metSnap = await getDoc(metRef);
            if (!metSnap.exists()) {
                // Initialize with default metabolic stats to avoid errors in Home/Recommendations
                await setDoc(metRef, {
                    age: 30,
                    height: 175,
                    weight: 70,
                    gender: 'male',
                    isDefault: true
                });
                console.log("Initialized default metabolic stats for new user:", user.uid);
            }
        } catch (err) {
            console.error("Error initializing user data:", err);
        }
    };

    const handleEmailAuth = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            if (isSignUp) {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(userCredential.user, { displayName: name || email.split('@')[0] });
                await initializeUserData(userCredential.user);
            } else {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                await initializeUserData(userCredential.user);
            }
            setScreen('Home');
        } catch (err) {
            setError(err.message);
        }
        setIsLoading(false);
    };

    const handleSocialLogin = async (providerName) => {
        setError('');
        setIsLoading(true);
        try {
            const provider = providerName === 'Google' ? googleProvider : facebookProvider;
            const result = await signInWithPopup(auth, provider);
            await initializeUserData(result.user);
            setScreen('Home');
        } catch (err) {
            setError(err.message);
        }
        setIsLoading(false);
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setResetMsg('');
        setIsLoading(true);
        try {
            await sendPasswordResetEmail(auth, email);
            setResetMsg('Password reset link sent to your email!');
        } catch (err) {
            setError(err.message);
        }
        setIsLoading(false);
    };

    if (isResetMode) {
        return (
            <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 items-center justify-center p-6 max-w-[430px] mx-auto shadow-2xl relative">
                <div className="w-full max-w-sm space-y-8 relative z-10">
                    <div className="text-center space-y-2">
                        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
                            <span className="material-symbols-outlined text-primary text-4xl font-light">lock_reset</span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Reset Password</h1>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Enter your email for the reset link.</p>
                    </div>

                    <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-8 rounded-[32px] shadow-sm border border-white dark:border-slate-800">
                        <form onSubmit={handleResetPassword} className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">{t('auth.email')}</label>
                                <input
                                    type="email"
                                    placeholder={t('auth.emailPlaceholder')}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:border-primary"
                                    required
                                />
                            </div>
                            {error && <p className="text-rose-500 text-xs font-bold">{error}</p>}
                            {resetMsg && <p className="text-emerald-500 text-xs font-bold">{resetMsg}</p>}
                            <button type="submit" disabled={isLoading} className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-50">
                                {isLoading ? t('common.loading') : 'Send Link'}
                            </button>
                        </form>
                    </div>
                    <button onClick={() => setIsResetMode(false)} className="w-full text-xs font-bold text-slate-500 mt-4">{t('common.back')}</button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 items-center justify-center p-6 max-w-[430px] mx-auto shadow-2xl overflow-hidden relative transition-colors">
            <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>

            <div className="w-full max-w-sm space-y-8 relative z-10">
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4">
                        <span className="material-symbols-outlined text-primary text-4xl font-light">all_inclusive</span>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white transition-colors">{t('auth.welcome')}</h1>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors">{t('auth.subtitle')}</p>
                </div>

                <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-8 rounded-[32px] shadow-sm border border-white dark:border-slate-800 transition-colors">
                    <form onSubmit={handleEmailAuth} className="space-y-4">
                        {isSignUp && (
                            <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Your Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:border-primary text-slate-900 dark:text-white"
                                    required
                                />
                            </div>
                        )}
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">{t('auth.email')}</label>
                            <input
                                type="email"
                                placeholder={t('auth.emailPlaceholder')}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:border-primary text-slate-900 dark:text-white"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">{t('auth.password')}</label>
                            <input
                                type="password"
                                placeholder={t('auth.passwordPlaceholder')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:border-primary text-slate-900 dark:text-white"
                                required
                            />
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-lg active:scale-95 transition-transform disabled:opacity-50">
                            {isLoading ? t('common.loading') : (isSignUp ? t('auth.signUp') : t('auth.signIn'))}
                        </button>
                    </form>

                    <div className="text-right mt-2">
                        <button onClick={() => setIsResetMode(true)} className="text-[10px] font-bold text-slate-400 hover:text-primary transition-colors">{t('auth.forgotPassword')}</button>
                    </div>

                    <div className="mt-8 relative">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-800"></div></div>
                        <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest"><span className="bg-white dark:bg-slate-900 px-4 text-slate-400 transition-colors">{t('auth.orContinueWith')}</span></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-6">
                        <button onClick={() => handleSocialLogin('Google')} className="flex items-center justify-center gap-2 py-3.5 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/50 hover:bg-slate-50 transition-colors">
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="G" />
                            <span className="text-[11px] font-black text-slate-700 dark:text-slate-300">Google</span>
                        </button>
                        <button onClick={() => handleSocialLogin('Facebook')} className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-[#1877F2] hover:bg-[#166fe5] text-white transition-colors">
                            <span className="font-bold">f</span>
                            <span className="text-[11px] font-black">Facebook</span>
                        </button>
                    </div>
                </div>

                <div className="text-center">
                    <button onClick={() => setIsSignUp(!isSignUp)} className="text-xs font-bold text-slate-500 hover:text-primary transition-colors">
                        {isSignUp ? t('auth.haveAccount') : t('auth.noAccount')} <span className="text-primary ml-1">{isSignUp ? t('auth.signIn') : t('auth.signUp')}</span>
                    </button>
                </div>

                {error && <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 rounded-2xl text-rose-500 text-xs font-bold text-center">{error}</div>}
                
                <button onClick={() => setScreen('Home')} className="w-full text-xs font-black text-slate-400 uppercase tracking-widest pt-4 opacity-50 hover:opacity-100 transition-opacity">
                    {t('common.skip')}
                </button>
            </div>
        </div>
    );
}
