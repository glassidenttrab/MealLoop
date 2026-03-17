import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, FacebookAuthProvider, sendPasswordResetEmail, updateProfile } from 'firebase/auth';

export default function Auth({ setScreen }) {
    const [isLogin, setIsLogin] = useState(true);
    const [isResetMode, setIsResetMode] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [resetMsg, setResetMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAuth = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
                console.log("Logged in!");
            } else {
                if (password !== confirmPassword) {
                    throw new Error("Passwords do not match.");
                }
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                if (name.trim() !== '') {
                    await updateProfile(userCredential.user, { displayName: name });
                }
                console.log("User created!", name);
            }
            setScreen('Home');
        } catch (error) {
            console.error("Auth error:", error);
            let userFriendlyMsg = error.message;
            if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
                userFriendlyMsg = "Invalid email or password. Please check your credentials.";
            } else if (error.code === 'auth/email-already-in-use') {
                userFriendlyMsg = "This email is already registered. Try logging in instead.";
            } else if (error.code === 'auth/weak-password') {
                userFriendlyMsg = "Password is too weak. Please use at least 6 characters.";
            } else if (error.code === 'auth/network-request-failed') {
                userFriendlyMsg = "Network error. Please check your internet connection.";
            }
            setErrorMsg(userFriendlyMsg.replace('Firebase:', '').trim());
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = async (providerName) => {
        setErrorMsg('');
        setLoading(true);
        try {
            let provider;
            if (providerName === 'Google') {
                provider = new GoogleAuthProvider();
                await signInWithPopup(auth, provider);
            } else if (providerName === 'Facebook') {
                provider = new FacebookAuthProvider();
                await signInWithPopup(auth, provider);
            } else if (providerName === 'X') {
                const { TwitterAuthProvider } = await import('firebase/auth');
                provider = new TwitterAuthProvider();
                await signInWithPopup(auth, provider);
            } else if (['Naver', 'Kakao', 'Instagram'].includes(providerName)) {
                // These require custom backend integration (Firebase Functions + Custom Token)
                // for the actual implementation. For now, we show a professional notice.
                throw new Error(`${providerName} authentication requires additional developer console configuration and Custom Token bridging. This is prepared in the architecture but needs the [${providerName} Developers] API keys.`);
            } else {
                throw new Error(`${providerName} login is not configured yet.`);
            }

            console.log(`Successfully initiated ${providerName} login!`);
            // Note: If using redirect instead of popup for mobile, logic changes here.
            if (!['Naver', 'Kakao', 'Instagram'].includes(providerName)) {
                setScreen('Home');
            }
        } catch (error) {
            console.error(`${providerName} Auth error:`, error);
            let msg = error.message;
            if (error.code === 'auth/popup-blocked') msg = "Popup was blocked by your browser. Please allow popups.";
            if (error.code === 'auth/operation-not-allowed') msg = `${providerName} login is not enabled in the Firebase Console.`;
            setErrorMsg(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setResetMsg('');
        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, email);
            setResetMsg('Password reset link sent to your email! Please check your inbox.');
        } catch (error) {
            console.error("Reset error:", error);
            setErrorMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (isResetMode) {
        return (
            <div className="relative flex h-screen w-full flex-col overflow-hidden max-w-[430px] mx-auto bg-white dark:bg-slate-950 shadow-2xl items-center justify-center px-6">
                <div className="w-full space-y-8">
                    <div className="text-center">
                        <div className="size-16 bg-primary/10 rounded-2xl mx-auto flex items-center justify-center text-primary mb-4">
                            <span className="material-symbols-outlined text-[32px]">lock_reset</span>
                        </div>
                        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                            Reset Password
                        </h2>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            Enter your email and we'll send you a link to reset your password.
                        </p>
                    </div>

                    <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
                        <div className="space-y-4 rounded-md shadow-sm">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-slate-800 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                                    placeholder="Email address"
                                />
                            </div>
                        </div>

                        {errorMsg && (
                            <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 p-3 rounded-xl text-sm border border-rose-200 dark:border-rose-800">
                                {errorMsg.replace('Firebase:', '').trim()}
                            </div>
                        )}
                        {resetMsg && (
                            <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 p-3 rounded-xl text-sm border border-emerald-200 dark:border-emerald-800">
                                {resetMsg}
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                disabled={loading || !email}
                                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-offset-slate-950 transition-colors shadow-lg shadow-primary/30 disabled:opacity-50"
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </div>
                    </form>

                    <div className="flex items-center justify-center mt-6">
                        <button
                            type="button"
                            onClick={() => { setIsResetMode(false); setErrorMsg(''); setResetMsg(''); }}
                            className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                        >
                            Back to login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative flex h-screen w-full flex-col overflow-hidden max-w-[430px] mx-auto bg-white dark:bg-slate-950 shadow-2xl items-center justify-center px-6">
            <div className="w-full space-y-8">
                <div className="text-center">
                    <div className="size-16 bg-primary/10 rounded-2xl mx-auto flex items-center justify-center text-primary mb-4">
                        <span className="material-symbols-outlined text-[32px]">restaurant</span>
                    </div>
                    <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                        MealLoop
                    </h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {isLogin ? 'Welcome back! Please enter your details.' : 'Create an account to start your journey.'}
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleAuth}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    required={!isLogin}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-slate-800 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                                    placeholder="Full Name"
                                />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Email address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-slate-800 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                                placeholder="Email address"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-slate-800 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                                placeholder="Password (min. 6 characters)"
                            />
                        </div>
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    required={!isLogin}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="appearance-none relative block w-full px-4 py-3 border border-slate-300 dark:border-slate-800 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-100 bg-transparent rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                                    placeholder="Confirm Password"
                                />
                            </div>
                        )}
                    </div>

                    {errorMsg && (
                        <div className="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 p-3 rounded-xl text-sm border border-rose-200 dark:border-rose-800">
                            {errorMsg.replace('Firebase:', '').trim()}
                        </div>
                    )}

                    {isLogin && (
                        <div className="flex items-center justify-end">
                            <div className="text-sm">
                                <button type="button" onClick={() => { setIsResetMode(true); setErrorMsg(''); }} className="font-semibold text-primary hover:text-primary/80">
                                    Forgot your password?
                                </button>
                            </div>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-offset-slate-950 transition-colors shadow-lg shadow-primary/30 disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Sign in' : 'Sign up')}
                        </button>
                    </div>
                </form>

                <div className="mt-8">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-medium tracking-wide text-xs uppercase">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        {/* Google */}
                        <button onClick={() => handleSocialLogin('Google')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 border border-slate-300 dark:border-slate-800 rounded-xl shadow-sm bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            <span className="font-extrabold text-[#DB4437]">G</span>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-tight">Google</span>
                        </button>
                        {/* Facebook */}
                        <button onClick={() => handleSocialLogin('Facebook')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl shadow-sm bg-[#1877F2] hover:bg-[#1877F2]/90 transition-colors">
                            <span className="font-bold text-white font-serif text-[16px] leading-none mb-0.5">f</span>
                            <span className="text-xs font-bold text-white tracking-tight">Facebook</span>
                        </button>
                        {/* X */}
                        <button onClick={() => handleSocialLogin('X')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl shadow-sm bg-black dark:bg-white hover:bg-black/80 dark:hover:bg-slate-200 transition-colors">
                            <span className="font-bold text-white dark:text-black text-[16px] leading-none mb-0.5" style={{ fontFamily: "Arial" }}>𝕏</span>
                            <span className="text-xs font-bold text-white dark:text-black tracking-tight">X (Twitter)</span>
                        </button>
                        {/* Instagram */}
                        <button onClick={() => handleSocialLogin('Instagram')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl shadow-sm bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-90 transition-opacity">
                            <span className="font-bold text-white text-[10px]">IG</span>
                            <span className="text-xs font-bold text-white tracking-tight">Instagram</span>
                        </button>
                        {/* Kakao */}
                        <button onClick={() => handleSocialLogin('Kakao')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl shadow-sm bg-[#FEE500] hover:bg-[#FEE500]/90 transition-colors">
                            <span className="font-bold text-black" style={{ fontFamily: "Arial" }}>K</span>
                            <span className="text-xs font-bold text-black tracking-tight">Kakao</span>
                        </button>
                        {/* Naver */}
                        <button onClick={() => handleSocialLogin('Naver')} type="button" className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl shadow-sm bg-[#03C75A] hover:bg-[#03C75A]/90 transition-colors">
                            <span className="font-extrabold text-white">N</span>
                            <span className="text-xs font-bold text-white tracking-tight">Naver</span>
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                        type="button"
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                        {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                    </button>
                </div>

                {/* Temp skip button */}
                <div className="mt-8 text-center pb-8">
                    <button
                        onClick={() => setScreen('Home')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:hover:text-white dark:hover:bg-slate-900 transition-all"
                    >
                        <span>Skip to Home</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
