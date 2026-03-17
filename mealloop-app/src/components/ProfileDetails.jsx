import React, { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { updateProfile } from 'firebase/auth';

export default function ProfileDetails({ setScreen }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (auth.currentUser) {
            setName(auth.currentUser.displayName || "");
            setEmail(auth.currentUser.email || "");
        }
    }, []);

    const handleSave = async () => {
        if (!auth.currentUser) return;
        setLoading(true);
        setMessage("");
        try {
            await updateProfile(auth.currentUser, { displayName: name });
            setMessage("Profile updated successfully!");
            setTimeout(() => setScreen('Profile'), 1500);
        } catch (error) {
            console.error("Error updating profile:", error);
            setMessage("Failed to update profile.");
        }
        setLoading(false);
    };

    return (
        <div className="flex min-h-screen w-full flex-col bg-slate-50 dark:bg-slate-950 max-w-[430px] mx-auto shadow-2xl">
            <header className="flex items-center p-4 bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <button onClick={() => setScreen('Profile')} className="text-slate-500 material-symbols-outlined">arrow_back</button>
                <h1 className="text-lg font-bold flex-1 text-center">Profile Details</h1>
                <div className="w-6"></div>
            </header>
            <main className="p-6 flex-1">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 outline-none">
                    <div className="flex flex-col items-center mb-6">
                        <div className="bg-primary/10 size-24 rounded-full flex items-center justify-center text-primary mb-2 overflow-hidden">
                            {auth.currentUser?.photoURL ? (
                                <img src={auth.currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span className="material-symbols-outlined text-[40px]">person</span>
                            )}
                        </div>
                        <p className="text-xs font-bold text-slate-400">Photo managed via Google</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Display Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                disabled
                                className="w-full bg-slate-100 dark:bg-slate-800 border border-transparent rounded-xl px-4 py-3 text-sm text-slate-500 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {message && (
                        <p className={`text-sm text-center mt-4 font-bold ${message.includes('success') ? 'text-green-500' : 'text-red-500'}`}>
                            {message}
                        </p>
                    )}

                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full mt-8 bg-primary text-white py-4 rounded-xl font-bold active:scale-95 transition-transform disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </main>
        </div>
    );
}
