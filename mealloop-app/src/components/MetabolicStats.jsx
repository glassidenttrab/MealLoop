import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useLanguage } from '../contexts/LanguageContext';

export default function MetabolicStats({ setScreen }) {
    const { t } = useLanguage();
    const [age, setAge] = useState(30);
    const [height, setHeight] = useState(175);
    const [weight, setWeight] = useState(70);
    const [gender, setGender] = useState('male');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            if (auth.currentUser) {
                try {
                    const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'metabolic');
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        if (data.age) setAge(data.age);
                        if (data.height) setHeight(data.height);
                        if (data.weight) setWeight(data.weight);
                        if (data.gender) setGender(data.gender);
                    }
                } catch (error) {
                    console.error("Error fetching settings:", error);
                }
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        if (!auth.currentUser) return;
        setSaving(true);
        try {
            const docRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'metabolic');
            await setDoc(docRef, { age, height, weight, gender }, { merge: true });
            setScreen('Profile');
        } catch (error) {
            console.error("Error saving settings:", error);
        }
        setSaving(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">{t('common.loading')}</div>;

    const tdee = Math.round(10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161) + 400);

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl transition-colors">
            <header className="flex items-center p-4 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center text-slate-900 dark:text-white">{t('metabolic.title')}</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1 space-y-6">
                <div className="bg-primary/5 p-6 rounded-3xl border border-primary/20 text-center">
                    <p className="text-sm font-bold text-primary uppercase tracking-wider mb-2">{t('metabolic.tdeeTitle')}</p>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white">{tdee} <span className="text-base font-normal text-slate-500">{t('metabolic.kcalDay')}</span></h2>
                    <p className="text-xs text-slate-500 mt-2">{t('metabolic.equation')}</p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4 transition-colors">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('metabolic.sex')}</label>
                        <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-slate-900 dark:text-slate-100">
                            <option value="male">{t('metabolic.male')}</option>
                            <option value="female">{t('metabolic.female')}</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.age')}
                            <span className="text-primary">{age} {t('metabolic.yrs')}</span>
                        </label>
                        <input type="range" min="15" max="100" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.height')}
                            <span className="text-primary">{height} {t('metabolic.cm')}</span>
                        </label>
                        <input type="range" min="100" max="250" value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                            {t('metabolic.weight')}
                            <span className="text-primary">{weight} {t('metabolic.kg')}</span>
                        </label>
                        <input type="range" min="30" max="200" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full accent-primary appearance-none bg-slate-200 dark:bg-slate-800 h-2 rounded-full outline-none" />
                    </div>
                </div>

                <button onClick={handleSave} disabled={saving} className="w-full mt-4 bg-primary text-white py-4 rounded-xl font-bold active:scale-95 transition-transform disabled:opacity-50">
                    {saving ? t('common.saving') : t('common.saveUpdates')}
                </button>
            </main>
        </div>
    );
}
