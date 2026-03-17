import React, { useState } from 'react';

export default function VisionData({ setScreen }) {
    const [allowTraining, setAllowTraining] = useState(false);
    const [storeImages, setStoreImages] = useState(true);

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">Vision Data Management</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1 space-y-6">
                <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 flex gap-4">
                    <span className="material-symbols-outlined text-primary text-[32px]">manage_search</span>
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">How AI uses your data</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Images you scan are processed on-device or securely relayed to our Vision API for nutritional analysis. Images are stripped of Exif data.</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                    <div className="p-5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-bold">Store Scan History</span>
                            <div onClick={() => setStoreImages(!storeImages)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${storeImages ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${storeImages ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Save thumbnails of your food for your log history.</p>
                    </div>

                    <div className="p-5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-bold">Contribute to Training Labeling</span>
                            <div onClick={() => setAllowTraining(!allowTraining)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${allowTraining ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${allowTraining ? 'translate-x-6' : 'translate-x-1'}`}></span>
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Allow your anonymized food images to be used to train our AI model to be more accurate.</p>
                    </div>
                </div>

                <button onClick={() => alert("All vision data cleared.")} className="w-full flex justify-center items-center gap-2 p-4 border border-rose-200 dark:border-rose-900 text-rose-500 rounded-xl font-bold text-sm hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors">
                    <span className="material-symbols-outlined text-[18px]">delete_forever</span>
                    Delete All Historical Vision Data
                </button>
            </main>
        </div>
    );
}
