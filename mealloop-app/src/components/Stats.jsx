import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import BottomNav from './BottomNav';

export default function Stats({ setScreen }) {
    const [recentLogs, setRecentLogs] = useState([]);

    useEffect(() => {
        const fetchRecentLogs = async () => {
            try {
                const uid = auth.currentUser ? auth.currentUser.uid : "anonymous_user";
                const q = query(
                    collection(db, "users", uid, "mealLogs"),
                    orderBy("timestamp", "desc"),
                    limit(7)
                );

                const querySnapshot = await getDocs(q);
                const logs = [];
                querySnapshot.forEach((doc) => {
                    logs.push({ id: doc.id, ...doc.data() });
                });

                // reverse to display chronologically from left to right in the chart
                setRecentLogs(logs.reverse());
            } catch (error) {
                console.error("Error fetching meal logs:", error);
            }
        };

        fetchRecentLogs();
    }, []);

    // Prepare chart data. If less than 7, pad with zeroes up front
    const chartData = [...recentLogs];
    while (chartData.length < 7) {
        chartData.unshift({ totalKcal: 0, items: [{ name: '-' }] });
    }
    const maxEnergy = Math.max(...chartData.map(l => l.totalKcal), 1000); // minimum scale size 1000

    return (
        <div className="relative flex h-screen w-full flex-col overflow-hidden max-w-[430px] mx-auto bg-white dark:bg-slate-950 shadow-2xl">
            <header className="flex items-center px-6 pt-12 pb-4 bg-white dark:bg-slate-950 sticky top-0 z-10">
                <h1 className="text-xl font-bold leading-none">Your Insights</h1>
            </header>

            <main className="flex-1 overflow-y-auto px-5 space-y-6 pb-28 pt-4">
                <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                    <h2 className="text-lg font-bold mb-4">Calorie Trends</h2>
                    <div className="h-40 w-full flex items-end justify-between px-2 gap-2 mt-4">
                        {/* Dynamic DB chart */}
                        {chartData.map((log, i) => {
                            const barHeight = log.totalKcal === 0 ? 5 : (log.totalKcal / maxEnergy) * 100;
                            return (
                                <div key={i} className="flex flex-col items-center gap-2 group relative">
                                    <div className="absolute -top-8 bg-slate-800 text-white text-[10px] py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                        {log.totalKcal > 0 ? `${log.totalKcal} kcal` : 'No data'}
                                    </div>
                                    <div
                                        className={`w-8 rounded-t-lg transition-all duration-700 ease-out ${log.totalKcal > 0 ? 'bg-primary' : 'bg-slate-100 dark:bg-slate-800'}`}
                                        style={{ height: `${barHeight}%` }}
                                    ></div>
                                    <span className="text-[10px] font-bold text-slate-400 capitalize max-w-[32px] truncate text-center overflow-hidden">
                                        {log.items?.[0]?.name.substring(0, 3) || '-'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-primary/10 p-4 rounded-3xl border border-primary/20">
                        <p className="text-xs font-bold text-primary uppercase">Total Logs</p>
                        <p className="text-2xl font-black mt-1">{recentLogs.length} <span className="text-sm font-normal">meals</span></p>
                    </div>
                    <div className="bg-accent-green/10 dark:bg-green-900/20 p-4 rounded-3xl border border-green-500/20">
                        <p className="text-xs font-bold text-success uppercase">Avg Calories</p>
                        <p className="text-2xl font-black mt-1">
                            {recentLogs.length > 0 ? Math.round(recentLogs.reduce((acc, curr) => acc + (curr.totalKcal || 0), 0) / recentLogs.length) : 0}
                            <span className="text-[10px] font-normal uppercase tracking-wider ml-1">kcal</span>
                        </p>
                    </div>
                </div>

                <section>
                    <h2 className="text-lg font-bold mb-4">Log History</h2>
                    <div className="space-y-3">
                        {recentLogs.length === 0 && (
                            <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 dark:bg-slate-900 rounded-xl">No meals logged yet. Go snap a photo!</p>
                        )}
                        {[...recentLogs].reverse().map((log, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center text-orange-500">
                                        <span className="material-symbols-outlined">restaurant_menu</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm capitalize">{log.items?.[0]?.name || "Unknown Meal"}</h4>
                                        <p className="text-[10px] text-slate-400">
                                            {log.timestamp ? new Date(log.timestamp.seconds * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-lg text-primary">{log.totalKcal || 0}</span>
                                    <span className="text-[10px] text-slate-400 ml-1">kcal</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <BottomNav current="Stats" setScreen={setScreen} />
        </div>
    );
}
