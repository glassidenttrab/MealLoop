import React from 'react';

export default function PrivacyPolicy({ setScreen }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-white dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">Privacy Policy</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1 overflow-y-auto space-y-6 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">1. Data Collection</h2>
                    <p>We collect visual data from the foods you scan using your camera. This data is temporarily stored to power our AI recognition model, minimizing the data footprint linked to your personal identity.</p>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">2. Usage of Your Information</h2>
                    <p>Your data is used solely to generate personalized health insights, compute estimated calories, and provide AI health coaching feedback.</p>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">3. Data Sharing</h2>
                    <p>We do not sell or rent your personal data to third parties. We may use anonymized, aggregated data for system improvements and AI model training.</p>
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">4. Your Rights</h2>
                    <p>You have the right to request deletion of your account and all associated health metadata. You can manage this from your Security settings.</p>
                </div>
            </main>
        </div>
    );
}
