import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs, doc, getDoc, orderBy } from 'firebase/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import BottomNav from './BottomNav';

export default function Recommendations({ setScreen }) {
    const { t, language } = useLanguage();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [userInput, setUserInput] = useState('');
    const [userData, setUserData] = useState({ tdee: 0, consumed: 0 });
    const [recommendations, setRecommendations] = useState([]);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    useEffect(() => {
        const fetchData = async () => {
            if (!auth.currentUser) return;
            setLoading(true);
            try {
                // 1. Fetch TDEE
                const metRef = doc(db, 'users', auth.currentUser.uid, 'settings', 'metabolic');
                const metSnap = await getDoc(metRef);
                let tdee = 2000; // default
                if (metSnap.exists()) {
                    const d = metSnap.data();
                    tdee = Math.round(10 * d.weight + 6.25 * d.height - 5 * d.age + (d.gender === 'male' ? 5 : -161) + 400);
                }

                // 2. Fetch Today's Meals
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const mealRef = collection(db, `users/${auth.currentUser.uid}/mealLogs`);
                const q = query(mealRef, where('timestamp', '>=', today), orderBy('timestamp', 'desc'));
                const querySnap = await getDocs(q);
                
                let consumed = 0;
                querySnap.forEach(doc => {
                    consumed += doc.data().totalKcal || 0;
                });

                setUserData({ tdee, consumed });
                
                // 3. Generate AI Recommendation
                await generateInitialRecommendation(tdee, consumed);
            } catch (error) {
                console.error("Error fetching data:", error);
                setMessages([{ role: 'ai', text: t('common.error') }]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [auth.currentUser, t]);

    const generateInitialRecommendation = async (tdee, consumed) => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
        You are an expert AI Health Coach for the application 'MealLoop'.
        User Goal (TDEE): ${tdee} kcal
        Consumed Today: ${consumed} kcal
        Remaining: ${tdee - consumed} kcal
        
        Language: ${language === 'kr' ? 'Korean' : 'English'}
        
        Provide a coaching message and 3 recipe recommendations.
        The message should be encouraging and brief.
        
        Return ONLY a JSON object:
        {
            "coachMessage": "Brief coaching message in ${language === 'kr' ? 'Korean' : 'English'}",
            "recipes": [
                { "name": "Recipe Name", "kcal": number, "time": "15 min", "tag": "High Protein", "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400" },
                { "name": "Recipe Name", "kcal": number, "time": "10 min", "tag": "Low Carb", "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400" },
                { "name": "Recipe Name", "kcal": number, "time": "20 min", "tag": "Balanced", "image": "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400" }
            ]
        }
        `;

        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            let text = response.text();
            text = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
            const data = JSON.parse(text);
            
            setMessages([{ role: 'ai', text: data.coachMessage }]);
            setRecommendations(data.recipes);
        } catch (error) {
            console.error("AI Error:", error);
            setMessages([{ role: 'ai', text: t('common.error') }]);
        }
    };

    const handleSendMessage = async () => {
        if (!userInput.trim()) return;
        const userMsg = userInput;
        setUserInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);

        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        try {
            const prompt = `User said: "${userMsg}". Respond as a health coach in ${language === 'kr' ? 'Korean' : 'English'}. Keep it short.`;
            const result = await model.generateContent(prompt);
            const response = await result.response;
            setMessages(prev => [...prev, { role: 'ai', text: response.text() }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'ai', text: t('common.error') }]);
        }
    };

    return (
        <div className="relative flex h-screen w-full flex-col max-w-[430px] mx-auto bg-slate-50 dark:bg-slate-950 overflow-hidden shadow-2xl transition-colors">
            {/* Header */}
            <header className="flex items-center bg-white dark:bg-slate-900 px-4 py-4 border-b border-slate-200 dark:border-slate-800 justify-between shrink-0 z-10 transition-colors">
                <button onClick={() => setScreen("Home")} className="text-slate-500 material-symbols-outlined hover:text-primary transition-colors">arrow_back_ios</button>
                <div className="flex flex-col items-center">
                    <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight">{t('recommend.title')}</h2>
                    <div className="flex items-center gap-1">
                        <div className="size-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{t('recommend.active')}</span>
                    </div>
                </div>
                <div className="w-10 flex justify-end">
                    <button className="text-slate-400 material-symbols-outlined">more_horiz</button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto px-4 py-6 space-y-6 hide-scrollbar flex flex-col">
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                            <div className={`size-10 rounded-full flex items-center justify-center border shrink-0 ${msg.role === 'ai' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-slate-200 border-slate-300'}`}>
                                <span className="material-symbols-outlined text-[20px]">{msg.role === 'ai' ? 'smart_toy' : 'person'}</span>
                            </div>
                            <div className={`flex flex-col gap-1 max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter px-1">
                                    {msg.role === 'ai' ? t('recommend.agentName') : 'You'}
                                </span>
                                <div className={`px-4 py-3 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${msg.role === 'ai' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none' : 'bg-primary text-white rounded-tr-none'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {/* Recommendations Carousel (only for AI role at the start) */}
                {recommendations.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 hide-scrollbar"
                    >
                        {recommendations.map((recipe, idx) => (
                            <div key={idx} className="flex flex-col gap-3 rounded-3xl min-w-[240px] bg-white dark:bg-slate-800 p-3 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 group cursor-pointer transition-all hover:scale-[1.02]">
                                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden">
                                    <img src={recipe.image} alt={recipe.name} className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
                                    <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 dark:bg-slate-900/90 rounded-lg backdrop-blur-sm border border-white/20 shadow-sm">
                                        <p className="text-[10px] font-extrabold text-primary uppercase tracking-wider flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[12px] fill-1">verified</span> {recipe.tag}
                                        </p>
                                    </div>
                                </div>
                                <div className="px-1 py-1">
                                    <h3 className="text-slate-900 dark:text-white text-base font-bold mb-1 truncate">{recipe.name}</h3>
                                    <div className="flex items-center gap-3 text-slate-500 text-[11px] font-bold">
                                        <div className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-sm text-orange-500 fill-1">local_fire_department</span>
                                            {recipe.kcal} kcal
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="material-symbols-outlined text-sm text-blue-500">schedule</span>
                                            {recipe.time}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}

                {loading && (
                    <div className="flex items-center gap-3 animate-pulse">
                        <div className="size-10 rounded-full bg-slate-200"></div>
                        <div className="h-10 w-2/3 bg-slate-200 rounded-2xl rounded-tl-none"></div>
                    </div>
                )}
                <div ref={chatEndRef} />
            </main>

            {/* Input Area */}
            <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 pb-8 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                        <input 
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            className="w-full h-12 pl-4 pr-12 rounded-2xl border-none bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary/50 text-sm font-bold placeholder:text-slate-400 placeholder:font-medium transition-all" 
                            placeholder={t('recommend.inputPlaceholder')} 
                            type="text" 
                        />
                        <button onClick={handleSendMessage} className="absolute right-1 top-1 size-10 flex items-center justify-center text-primary group transition-all">
                            <span className="material-symbols-outlined text-[24px] group-hover:scale-110 group-active:scale-95">send</span>
                        </button>
                    </div>
                </div>
            </div>

            <BottomNav current="Recommendations" setScreen={setScreen} />
        </div>
    );
}
