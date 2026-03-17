import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { GoogleGenerativeAI } from '@google/generative-ai';

export default function Camera({ setScreen }) {
    const [status, setStatus] = useState('idle'); // idle, analyzing, detected
    const [aiData, setAiData] = useState(null);
    const [isLogging, setIsLogging] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    // Stop all camera streams
    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }
    };

    useEffect(() => {
        // Start local camera stream
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Camera error:", err);
                setErrorMsg("Camera access denied or unavailable.");
            }
        };
        startCamera();

        return stopCamera; // cleanup on unmount
    }, []);

    const analyzeImageWithGemini = async (base64Image) => {
        let apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            apiKey = prompt("Please enter your Gemini API Key. (Alternatively, add VITE_GEMINI_API_KEY to your .env file):");
            if (!apiKey) throw new Error("API Key is required for Vision API.");
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const promptText = `
        Analyze this image of a meal. Identify the individual food items, estimate their calories (kcal).
        Return ONLY a perfectly formatted JSON object with no markdown backticks, no markdown formatting at all.
        Format schema:
        {
            "items": [
                { "name": "Food Name", "kcal": 250, "top": "30%", "left": "40%" }
            ],
            "totalKcal": 250
        }
        For 'top' and 'left', estimate their rough relative CSS positions as percentages (e.g., "50%", "20%") in the layout frame.
        `;

        const baseData = base64Image.split(",")[1];
        const imagePart = {
            inlineData: { data: baseData, mimeType: "image/jpeg" }
        };

        try {
            const result = await model.generateContent([promptText, imagePart]);
            let responseText = result.response.text();
            
            // Robust cleaning for common AI output issues (like markdown fences)
            responseText = responseText.replace(/```json/gi, '').replace(/```/gi, '').trim();
            
            const parsedData = JSON.parse(responseText);
            
            // Validate schema
            if (!parsedData.items || !Array.isArray(parsedData.items)) {
                throw new Error("Invalid AI response: 'items' array missing.");
            }
            if (typeof parsedData.totalKcal !== 'number') {
                throw new Error("Invalid AI response: 'totalKcal' must be a number.");
            }
            
            return parsedData;
        } catch (err) {
            console.error("Gemini Analysis Error:", err);
            if (err instanceof SyntaxError) {
                throw new Error("AI returned unreadable data. Please try again with a clearer photo.");
            }
            throw new Error(err.message || "Failed to analyze image with AI.");
        }
    };

    const handleCapture = async () => {
        if (status === 'idle') {
            if (!videoRef.current) return;

            setStatus('analyzing');
            setErrorMsg('');

            try {
                // Capture frame to canvas
                const video = videoRef.current;
                const canvas = canvasRef.current;
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);

                // Analyze with Gemini
                const parsedData = await analyzeImageWithGemini(imageDataUrl);

                setAiData(parsedData);
                setStatus('detected');
                stopCamera(); // Freeze frame on current background

                // Keep image mapped
                videoRef.current.style.display = 'none';
                canvas.style.display = 'block';

            } catch (err) {
                console.error("Analysis Error:", err);
                setErrorMsg(err.message || "Failed to analyze image.");
                setStatus('idle');
            }
        } else {
            // Reset to idle
            setStatus('idle');
            setAiData(null);
            setErrorMsg('');

            // Restart camera
            if (canvasRef.current) canvasRef.current.style.display = 'none';
            if (videoRef.current) {
                videoRef.current.style.display = 'block';
                navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
                    .then(stream => videoRef.current.srcObject = stream)
                    .catch(e => console.error(e));
            }
        }
    };
    const handleLogToFirebase = async () => {
        if (!aiData) return;
        setIsLogging(true);
        setErrorMsg('');
        try {
            const currentUser = auth?.currentUser;
            const userId = currentUser ? currentUser.uid : "anonymous_user";

            // Add a timeout just in case Firestore is unreachable or not created yet
            const addPromise = addDoc(collection(db, `users/${userId}/mealLogs`), {
                items: aiData.items,
                totalKcal: aiData.totalKcal,
                timestamp: serverTimestamp(),
                photoUrl: "simulated_photo_url",
            });

            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Database connection timed out. Please check your internet connection.")), 10000)
            );

            await Promise.race([addPromise, timeoutPromise]);

            console.log("Meal logged successfully to Firebase!");
            setScreen('Home');
        } catch (error) {
            console.error("Error logging meal: ", error);
            if (error.code === 'permission-denied') {
                setErrorMsg("Permission denied. Please make sure you are logged in correctly.");
            } else {
                setErrorMsg(error.message || "Failed to save meal data.");
            }
        } finally {
            setIsLogging(false);
        }
    };

    return (
        <div className="relative mx-auto max-w-[430px] h-screen bg-black flex flex-col overflow-hidden shadow-2xl">
            {/* Camera Viewfinder */}
            <div className={`absolute inset-0 w-full h-full transition-all duration-700 ${status === 'analyzing' ? 'scale-105 blur-sm brightness-50' : ''}`}>
                <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover"></video>
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover hidden"></canvas>
            </div>
            {/* Simulated Loading Overlay */}
            {status === 'analyzing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-20">
                    <span className="material-symbols-outlined text-4xl animate-spin text-primary">data_usage</span>
                    <p className="mt-4 font-bold tracking-widest uppercase text-sm animate-pulse text-white/90">Analyzing Food...</p>
                </div>
            )}

            {/* Floating Bounding Boxes (AI Recognition) */}
            {status === 'detected' && aiData && (
                <>
                    {aiData.items.map((item, idx) => (
                        <div key={idx} className="absolute w-[40%] h-[35%] border-2 border-primary/80 rounded-xl backdrop-blur-sm bg-primary/10 flex flex-col justify-start items-start p-2 animate-[pulse_2s_ease-in-out_infinite]"
                            style={{ top: item.top, left: item.left, right: item.right }}
                        >
                            <div className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg shadow-primary/40">
                                <span className="material-symbols-outlined text-sm">check_circle</span>
                                {item.name}
                            </div>
                            <div className="mt-auto self-end bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-full border border-white/20">
                                Est. {item.kcal} kcal
                            </div>
                        </div>
                    ))}
                </>
            )}

            {/* Top Navigation */}
            <div className="relative z-10 flex items-center justify-between p-4 pt-12 bg-gradient-to-b from-black/80 to-transparent">
                <button
                    onClick={() => setScreen('Home')}
                    className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20 hover:bg-black/60 transition-colors"
                >
                    <span className="material-symbols-outlined">close</span>
                </button>
                <div className="bg-black/40 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 shadow-lg">
                    <h2 className="text-white text-sm font-bold tracking-tight text-center">
                        {status === 'idle' && "Point to your food"}
                        {status === 'analyzing' && "Scanning with AI"}
                        {status === 'detected' && "Vision Active"}
                    </h2>
                </div>
                <button className="flex size-10 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white border border-white/20 hover:bg-black/60 transition-colors">
                    <span className="material-symbols-outlined">flashlight_on</span>
                </button>
            </div>

            <div className="flex-grow"></div>

            {/* Bottom Controls Area */}
            <div className="relative z-10 p-4 space-y-4 pb-8 bg-gradient-to-t from-black via-black/80 to-transparent">

                {status === 'detected' && (
                    <div className="flex items-center gap-2 animate-fade-in">
                        <div className="flex-1 bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden flex items-center px-4 h-12">
                            <span className="material-symbols-outlined text-white/60 mr-2">add_circle</span>
                            <input className="bg-transparent border-none focus:outline-none focus:ring-0 text-white placeholder-white/50 text-sm w-full h-full p-0" placeholder="Add hidden oils, dressings..." type="text" />
                        </div>
                    </div>
                )}

                {/* Confirm Add to log */}
                {status === 'detected' && aiData && (
                    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-2xl p-3 flex items-center justify-between shadow-2xl animate-fade-in transform translate-y-0 opacity-100 transition-all">
                        <div className="flex -space-x-2">
                            <div className="size-11 rounded-full border-2 border-black bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAFZTdj5pOuVoDWJIYsM9A_qkGD4hO9LQIZS7dIgL7euS9b9m6LEoFp_1nmFNRhdSXqPMhP0g2E-s-DMCOfIcwOkEcXyqBkbFrJUpmPBRpwJYt9-2Ab5GIcUxtMIK2M0qGuEtF3163k9vGjbhk6wyobS8BySWrADIww3_So7ldg-OxRPD2X9TnpSBaaO8Aqc_a6_Hhs-13BuvkliX1sYFcx3UWyc06YlgIB7tdGF3c5lVdeNuH_u2vT9txnnFeWNP09AVSMYwsJ5ENx")' }}></div>
                            <div className="size-11 rounded-full border-2 border-black bg-cover bg-center" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuAKRONmZ2oi6AJzr3CRp_hbHRmShCv9h_y5FK97i0fYIeEWxPJ_6T6EMaHOn_h64Z3zqeBaWhPrJ-Jz9mZCxxYeyaldDkTCQedVlDCHdO9NX9GCQ7FPUMLVq5rEKPwIrtdkZ_4ftEzuwLoqslUcSUCW2eEcBu1Hx9icqz9HaAWs9UbMMqcTtucRw1schkKn7fJoRKe0mzq4ZmKJWjyA0V9wafIpYTp87ilLQxzINcS9YnFdpSlOZEZ--0mxa1zK2QcPCRaDCx1nlxQO")' }}></div>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-[10px] text-white/60 uppercase font-bold tracking-widest">Total Energy</span>
                            <span className="text-white font-bold text-lg">{aiData.totalKcal} kcal</span>
                        </div>
                        <button
                            onClick={handleLogToFirebase}
                            disabled={isLogging}
                            className={`bg-primary hover:bg-primary/90 text-white font-bold px-6 h-12 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-primary/30 ${isLogging ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isLogging ? 'Logging...' : 'Log It'}
                            {!isLogging && <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>}
                        </button>
                    </div>
                )}

                {errorMsg && (
                    <div className="bg-red-500/90 text-white text-xs p-3 rounded-lg text-center animate-fade-in shadow-lg">
                        <span className="font-bold">Error:</span> {errorMsg}
                    </div>
                )}

                {/* Shutter actions */}
                <div className="flex items-center justify-around pt-2">
                    <button className="flex flex-col items-center gap-1 text-white/70 hover:text-white transition-colors">
                        <div className="size-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
                            <span className="material-symbols-outlined">photo_library</span>
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-tighter">Gallery</span>
                    </button>

                    <button
                        onClick={handleCapture}
                        className={`size-20 rounded-full border-4 flex items-center justify-center p-1 group transition-colors ${status === 'analyzing' ? 'border-primary/50' : 'border-white'}`}
                    >
                        <div className={`size-full rounded-full group-active:scale-95 transition-all ${status === 'analyzing' ? 'bg-primary animate-pulse' : 'bg-white'}`}></div>
                    </button>

                    <button className="flex flex-col items-center gap-1 text-white/70 hover:text-white transition-colors">
                        <div className="size-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
                            <span className="material-symbols-outlined">barcode_scanner</span>
                        </div>
                        <span className="text-[10px] font-medium uppercase tracking-tighter">Scan</span>
                    </button>
                </div>
            </div>

            {/* iOS Indicator */}
            <div className="h-1.5 w-32 bg-white/40 rounded-full mx-auto mb-2 absolute bottom-2 left-1/2 -translate-x-1/2 z-20"></div>
        </div >
    );
}
