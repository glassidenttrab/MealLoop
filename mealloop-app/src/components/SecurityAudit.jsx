import React from 'react';

export default function SecurityAudit({ setScreen }) {
    const checks = [
        { title: "Authentication", status: "Secure", icon: "password", detail: "Using verified authenticators." },
        { title: "End-to-End Encryption", status: "Active", icon: "enhanced_encryption", detail: "Health logs and vision data are encrypted." },
        { title: "Connected Devices", status: "1 Device", icon: "devices", detail: "Current session only." },
        { title: "Third-party Apps", status: "None", icon: "app_blocking", detail: "No external apps connected." }
    ];

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">Security Audit</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1 space-y-4">
                <div className="text-center py-6 bg-green-50 dark:bg-green-900/10 rounded-3xl border border-green-200 dark:border-green-800 mb-6">
                    <span className="material-symbols-outlined text-green-500 text-[48px] mb-2">gpp_good</span>
                    <h2 className="text-xl font-bold text-green-700 dark:text-green-400">Account Secure</h2>
                    <p className="text-sm text-green-600 dark:text-green-500 mt-1">No vulnerabilities found.</p>
                </div>

                <div className="space-y-3">
                    {checks.map((check, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">{check.icon}</span>
                                <div>
                                    <h3 className="text-sm font-bold">{check.title}</h3>
                                    <p className="text-xs text-slate-400">{check.detail}</p>
                                </div>
                            </div>
                            <span className="text-xs font-bold text-green-500 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-md">{check.status}</span>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
