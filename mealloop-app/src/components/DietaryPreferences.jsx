import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function DietaryPreferences({ setScreen }) {
    const preferences = [
        { id: 'keto', name: 'Keto', icon: 'egg_alt', desc: 'High fat, ultra-low carb' },
        { id: 'vegan', name: 'Vegan', icon: 'spa', desc: 'No animal products' },
        { id: 'paleo', name: 'Paleo', icon: 'set_meal', desc: 'Whole foods, grains-free' },
        { id: 'gluten', name: 'Gluten-Free', icon: 'psychiatry', desc: 'No wheat or grains' },
        { id: 'intermittent', name: 'Fasting 16:8', icon: 'timer', desc: 'Time-restricted eating' }
    ];

    const [activePrefs, setActivePrefs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            if (auth.currentUser) {
                try {
                    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'dietary');
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        if (data.activePrefs) setActivePrefs(data.activePrefs);
                    }
                } catch (error) {
                    console.error("Error fetching settings:", error);
                }
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const togglePref = (id) => {
        setActivePrefs(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
    };

    const handleSave = async () => {
        if (!auth.currentUser) return;
        setSaving(true);
        try {
            const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'dietary');
            await setDoc(docRef, { activePrefs }, { merge: true });
            setScreen('Profile');
        } catch (error) {
            console.error("Error saving settings:", error);
        }
        setSaving(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">Loading...</div>;

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">Dietary Preferences</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Select your dietary frameworks. The AI Coach will use this context to suggest meal adjustments and flag incompatible scanned foods.</p>
                <div className="space-y-4">
                    {preferences.map((pref) => {
                        const active = activePrefs.includes(pref.id);
                        return (
                            <button
                                key={pref.id}
                                onClick={() => togglePref(pref.id)}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${active ? 'bg-primary/10 border-primary shadow-sm' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-primary/50'}`}
                            >
                                <div className="flex items-center gap-4 text-left">
                                    <span className={`material-symbols-outlined text-[28px] ${active ? 'text-primary' : 'text-slate-400'}`}>{pref.icon}</span>
                                    <div>
                                        <h3 className={`font-bold ${active ? 'text-primary' : 'text-slate-700 dark:text-slate-200'}`}>{pref.name}</h3>
                                        <p className="text-[10px] text-slate-500">{pref.desc}</p>
                                    </div>
                                </div>
                                <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${active ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`}></span>
                                </div>
                            </button>
                        );
                    })}
                </div>
                <button onClick={handleSave} disabled={saving} className="w-full mt-6 bg-primary text-white py-4 rounded-xl font-bold active:scale-95 transition-transform disabled:opacity-50">
                    {saving ? 'Saving...' : 'Save Updates'}
                </button>
            </main>
        </div>
    );
}
