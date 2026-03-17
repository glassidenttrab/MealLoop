import React from 'react';

export default function Paywall({ setScreen }) {
    const handleSubscribe = () => {
        // Here we'll redirect to Stripe/PayPal checkout or unlock features
        setScreen('Home');
    };

    return (
        <div className="relative flex h-screen w-full flex-col overflow-y-auto max-w-[430px] mx-auto bg-slate-900 border-x border-slate-800 text-white">
            <div className="flex-1 px-6 pt-12 pb-24 flex flex-col items-center">

                <button
                    onClick={() => setScreen('Home')}
                    className="absolute top-6 left-6 p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white"
                >
                    <span className="material-symbols-outlined text-[24px]">close</span>
                </button>

                <div className="mt-8 text-center space-y-4">
                    <span className="inline-block p-1 px-3 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                        Premium Plan
                    </span>
                    <h1 className="text-4xl font-extrabold tracking-tight">
                        Unlock Your Full Potential
                    </h1>
                    <p className="text-slate-400 text-sm max-w-[280px] mx-auto">
                        Get detailed macro tracking, AI diet coaching, and unlimited barcode and food scans.
                    </p>
                </div>

                <div className="mt-8 space-y-4 w-full">
                    <div className="flex items-center gap-4 bg-slate-800 p-4 rounded-2xl border border-slate-700">
                        <div className="size-10 rounded-full bg-success/20 flex items-center justify-center text-success">
                            <span className="material-symbols-outlined">done</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">Unlimited AI Scans</h3>
                            <p className="text-xs text-slate-400">Scan any food automatically</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 bg-slate-800 p-4 rounded-2xl border border-slate-700">
                        <div className="size-10 rounded-full bg-success/20 flex items-center justify-center text-success">
                            <span className="material-symbols-outlined">done</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">Personalized Health Coach</h3>
                            <p className="text-xs text-slate-400">Get daily insights tailored to you</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 bg-slate-800 p-4 rounded-2xl border border-slate-700">
                        <div className="size-10 rounded-full bg-success/20 flex items-center justify-center text-success">
                            <span className="material-symbols-outlined">done</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">Detailed Data Export</h3>
                            <p className="text-xs text-slate-400">Export reports for your doctor</p>
                        </div>
                    </div>
                </div>

                <div className="mt-auto w-full pt-8 cursor-pointer group" onClick={handleSubscribe}>
                    <div className="relative p-6 rounded-3xl bg-gradient-to-br from-primary to-blue-600 border border-blue-400/30 overflow-hidden shadow-2xl shadow-primary/40 transform transition-transform group-hover:scale-[1.02]">
                        <div className="absolute -top-12 -right-12 size-32 bg-white/20 blur-2xl rounded-full"></div>
                        <div className="relative flex justify-between items-center text-white">
                            <div>
                                <h2 className="text-xl font-black">Pro Monthly</h2>
                                <p className="text-sm text-blue-100 mt-1">Billed monthly</p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-black">$4.99</p>
                                <p className="text-xs text-blue-200">/ mo</p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    className="mt-4 w-full py-4 text-center rounded-2xl font-bold bg-white text-slate-900 border border-white hover:bg-slate-100"
                    onClick={handleSubscribe}
                >
                    Subscribe Now
                </button>

                <p className="mt-4 text-[10px] text-slate-500 text-center px-4 leading-relaxed">
                    By subscribing, you agree to our Terms of Service. Your subscription will auto-renew. Cancel anytime in settings.
                </p>
            </div>
        </div>
    );
}
