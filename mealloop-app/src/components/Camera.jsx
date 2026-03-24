import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';

export default function Camera({ setScreen }) {
    const { t, language } = useLanguage();
    const [status, setStatus] = useState('idle'); // idle, analyzing, detected
    const [aiData, setAiData] = useState(null);
    const [isLogging, setIsLogging] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }
    };

    useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Camera error:", err);
                setErrorMsg(t('camera.error'));
            }
        };
        startCamera();
        return stopCamera;
    }, [t]);

    const analyzeImageWithGemini = async (base64Image) => {
        let apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const promptText = `
        Analyze this food image. Identify each dish or food item and provide its estimated calories.
        
        Language setting: ${language === 'kr' ? 'Korean' : 'English'}.
        Please provide the food names in ${language === 'kr' ? 'Korean' : 'English'}.
        
        Return ONLY a JSON object with this exact structure:
        {
            "items": [
                { "name": "Food Name (${language === 'kr' ? 'Korean' : 'English'})", "kcal": number, "top": "percentage%", "left": "percentage%" }
            ],
            "totalKcal": number
        }
        
        Note:
        - The percentage values for 'top' and 'left' should be relative to the image frame (0% to 100%).
        - Only return the JSON. No preamble, no postamble, no code blocks.
        `;

        const baseData = base64Image.split(",")[1];
        const imagePart = {
            inlineData: { data: baseData, mimeType: "image/jpeg" }
        };

        try {
            const result = await model.generateContent([promptText, imagePart]);
            const response = await result.response;
            let responseText = response.text();
            responseText = responseText.replace(/```json/gi, '').replace(/```/gi, '').trim();
            const parsedData = JSON.parse(responseText);
            parsedData.items = parsedData.items.map(item => ({
                ...item,
                kcal: Math.round(item.kcal || 0)
            }));
            parsedData.totalKcal = Math.round(parsedData.totalKcal || 0);
            return parsedData;
        } catch (err) {
            console.error("Gemini Analysis Error:", err);
            throw new Error(t('camera.error'));
        }
    };

    const handleCapture = async () => {
        if (status === 'idle') {
            if (!videoRef.current) return;
            setStatus('analyzing');
            setErrorMsg('');
            try {
                const video = videoRef.current;
                const canvas = canvasRef.current;
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
                const parsedData = await analyzeImageWithGemini(imageDataUrl);
                setAiData(parsedData);
                setStatus('detected');
                stopCamera();
                videoRef.current.style.display = 'none';
                canvas.style.display = 'block';
            } catch (err) {
                setErrorMsg(err.message);
                setStatus('idle');
            }
        } else {
            setStatus('idle');
            setAiData(null);
            setErrorMsg('');
            if (canvasRef.current) canvasRef.current.style.display = 'none';
            if (videoRef.current) {
                videoRef.current.style.display = 'block';
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                videoRef.current.srcObject = stream;
            }
        }
    };

    const handleLogToFirebase = async () => {
        if (!aiData) return;
        setIsLogging(true);
        setErrorMsg('');
        try {
            const userId = auth?.currentUser?.uid || "anonymous_user";
            await addDoc(collection(db, `users/${userId}/mealLogs`), {
                items: aiData.items,
                totalKcal: aiData.totalKcal,
                timestamp: serverTimestamp(),
                photoUrl: "simulated_photo_url",
            });
            setScreen('Home');
        } catch (error) {
            setErrorMsg(t('common.error'));
        } finally {
            setIsLogging(false);
        }
    };

    return (
        <div className="relative mx-auto max-w-[430px] h-screen bg-black flex flex-col overflow-hidden shadow-2xl">
            <div className={`absolute inset-0 w-full h-full transition-all duration-700 ${status === 'analyzing' ? 'scale-105 blur-sm brightness-50' : ''}`}>
                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover"></video>
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover hidden"></canvas>
            </div>

            {status === 'analyzing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-20">
                    <span className="material-symbols-outlined text-4xl animate-spin text-primary">data_usage</span>
                    <p className="mt-4 font-bold tracking-widest uppercase text-sm animate-pulse text-white/90">{t('camera.analyzing')}</p>
                </div>
            )}

            {status === 'detected' && aiData && (
                <div className="absolute inset-0 pointer-events-none z-10">
                    {aiData.items.map((item, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute w-[40%] min-h-[60px] border-2 border-primary/80 rounded-2xl backdrop-blur-md bg-black/20 flex flex-col justify-between p-2 shadow-2xl"
                            style={{ top: item.top, left: item.left }}
                        >
                            <div className="bg-primary text-white text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-1 w-fit shadow-lg shadow-primary/40 uppercase tracking-tighter">
                                {item.name}
                            </div>
                            <div className="self-end bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/10 backdrop-blur-sm">
                                {item.kcal} kcal
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            <div className="relative z-10 flex items-center justify-between p-4 pt-12 bg-gradient-to-b from-black/80 to-transparent">
                <button onClick={() => setScreen('Home')} className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20">
                    <span className="material-symbols-outlined">close</span>
                </button>
                <div className="bg-black/40 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5">
                    <h2 className="text-white text-sm font-bold tracking-tight text-center">
                        {status === 'idle' && t('camera.pointFood')}
                        {status === 'analyzing' && t('camera.analyzing')}
                        {status === 'detected' && t('camera.visionActive')}
                    </h2>
                </div>
                <button className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20">
                    <span className="material-symbols-outlined">flashlight_on</span>
                </button>
            </div>

            <div className="flex-grow"></div>

            <div className="relative z-10 p-4 space-y-4 pb-8 bg-gradient-to-t from-black via-black/80 to-transparent">
                {status === 'detected' && (
                    <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden flex items-center px-4 h-12">
                            <span className="material-symbols-outlined text-white/60 mr-2">add_circle</span>
                            <input className="bg-transparent border-none focus:outline-none focus:ring-0 text-white placeholder-white/50 text-sm w-full h-full p-0" placeholder={t('camera.addNotes')} type="text" />
                        </div>
                    </div>
                )}

                {status === 'detected' && aiData && (
                    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-3 flex items-center justify-between shadow-2xl">
                        <div className="flex flex-col items-center ml-4">
                            <span className="text-[10px] text-white/60 uppercase font-bold tracking-widest">{t('camera.totalCalories')}</span>
                            <span className="text-white font-bold text-lg">{aiData.totalKcal} kcal</span>
                        </div>
                        <button
                            onClick={handleLogToFirebase}
                            disabled={isLogging}
                            className="bg-primary hover:bg-primary/90 text-white font-bold px-6 h-12 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/30"
                        >
                            {isLogging ? t('common.loading') : t('camera.logMeal')}
                            {!isLogging && <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>}
                        </button>
                    </div>
                )}

                {errorMsg && (
                    <div className="bg-red-500/90 text-white text-xs p-3 rounded-lg text-center shadow-lg">
                        {errorMsg}
                    </div>
                )}

                <div className="flex items-center justify-around pt-2">
                    <button className="flex flex-col items-center gap-1 text-white/70 hover:text-white">
                        <div className="size-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
                            <span className="material-symbols-outlined">photo_library</span>
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-tighter">{t('camera.gallery')}</span>
                    </button>
                    <button onClick={handleCapture} className={`size-20 rounded-full border-4 flex items-center justify-center p-1 ${status === 'analyzing' ? 'border-primary/50' : 'border-white'}`}>
                        <div className={`size-full rounded-full ${status === 'analyzing' ? 'bg-primary animate-pulse' : 'bg-white'}`}></div>
                    </button>
                    <button className="flex flex-col items-center gap-1 text-white/70 hover:text-white">
                        <div className="size-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
                            <span className="material-symbols-outlined">barcode_scanner</span>
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-tighter">{t('camera.scan')}</span>
                    </button>
                </div>
            </div>
            <div className="h-1.5 w-32 bg-white/40 rounded-full mx-auto mb-2 absolute bottom-2 left-1/2 -translate-x-1/2 z-20"></div>
        </div >
    );
}
