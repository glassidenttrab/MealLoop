import React from 'react';
import BottomNav from './BottomNav';

export default function Recommendations({ setScreen }) {
    return (
        <>
            <div className="relative flex h-screen w-full flex-col max-w-[430px] mx-auto bg-background-light dark:bg-background-dark overflow-hidden shadow-2xl">
                {/*  Header  */}
                <div className="flex items-center bg-white dark:bg-slate-900 px-4 py-4 border-b border-slate-200 dark:border-slate-800 justify-between shrink-0">
                    <div className="text-slate-900 dark:text-slate-100 flex size-10 shrink-0 items-center justify-center cursor-pointer" onClick={() => setScreen("Home")}>
                        <span className="material-symbols-outlined">arrow_back_ios</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <h2 className="text-slate-900 dark:text-slate-100 text-lg font-bold leading-tight tracking-tight">AI Meal Recommendations</h2>
                        <div className="flex items-center gap-1">
                            <div className="size-2 rounded-full bg-accent-green"></div>
                            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Multi-Agent System Active</span>
                        </div>
                    </div>
                    <div className="flex size-10 items-center justify-end">
                        <button className="flex items-center justify-center rounded-lg text-slate-900 dark:text-slate-100">
                            <span className="material-symbols-outlined">more_horiz</span>
                        </button>
                    </div>
                </div>
                {/*  Chat Area  */}
                <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 hide-scrollbar">
                    {/*  AI Message  */}
                    <div className="flex items-start gap-3">
                        <div className="bg-primary/10 flex items-center justify-center rounded-full size-10 shrink-0 border border-primary/20">
                            <span className="material-symbols-outlined text-primary text-[20px]">smart_toy</span>
                        </div>
                        <div className="flex flex-1 flex-col gap-1.5 items-start">
                            <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-tight ml-1">NutriAI Agent</p>
                            <div className="text-sm font-medium leading-relaxed max-w-[85%] rounded-2xl rounded-tl-none px-4 py-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-800">
                                Based on your remaining daily macros (<span className="text-primary font-bold">350kcal</span>, <span className="text-accent-green font-bold">25g Protein</span>), I've analyzed 1,000+ recipes to find these perfect matches for your dinner.
                            </div>
                        </div>
                    </div>
                    {/*  Recipe Carousel  */}
                    <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 hide-scrollbar">
                        {/*  Card 1  */}
                        <div className="flex flex-col gap-3 rounded-2xl min-w-[260px] bg-white dark:bg-slate-800 p-3 shadow-md border border-slate-100 dark:border-slate-800">
                            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden">
                                <div className="absolute inset-0 bg-center bg-no-repeat bg-cover" data-alt="Gourmet grilled salmon with asparagus and lemon slice" style={ { backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuAYXwCP_bEfslbgS2Ol6ekG26hBWbVYsD6V2a32fH5Ik9eLTTKkYWAMPhgnlizqkZJXoPwdlRdjO8w3wGK9hjQ18nNqb9xjLGOqQRAMZ37lC5hDVPVhmaI7U0n610rdvCsLOSS9GgAObJ8X5ZM-JCVlC3kxcDADzYMBBI_TeqwUO5sr_A6hKF2SYgQioIiHoJT4HLlpwgI35N9MEw1F8OUOv8I1rte_1Wk9PmY6cgpM7NgFyP1S3iUEIpH1GvVSLt7TwG5tvQhR_wKk")` } }></div>
                                <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 dark:bg-slate-900/90 rounded-lg backdrop-blur-sm">
                                    <p className="text-[10px] font-bold text-accent-green uppercase tracking-wide flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px] fill-1">verified</span> High Protein
                                    </p>
                                </div>
                            </div>
                            <div className="px-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold">Atlantic Grilled Salmon</h3>
                                    <span className="text-primary material-symbols-outlined text-[20px] cursor-pointer">bookmark</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium">
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                                        340 kcal
                                    </div>
                                    <span className="size-1 rounded-full bg-slate-300"></span>
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">timer</span>
                                        15 min
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/*  Card 2  */}
                        <div className="flex flex-col gap-3 rounded-2xl min-w-[260px] bg-white dark:bg-slate-800 p-3 shadow-md border border-slate-100 dark:border-slate-800">
                            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden">
                                <div className="absolute inset-0 bg-center bg-no-repeat bg-cover" data-alt="Nutritious Mediterranean lentil salad bowl" style={ { backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuD3DuYC-N5KlDJMRaeQF1HefqGuH2_ocdmPY9b0YOGCZZgbjUEYvgXtfA3lJ9tCYAk_xOOQET0QbnSGMDdxtR2BTbmUCpftlK7CULAR55iCT0h-sSuZxuIZMVsYwzH6Ctl3980DMT7xLPZA8KoOMALSozfRMBumjsJdX21Dhax5CUnW2ZZh2jFWqSRL435YmXUVHy9hiR7ri0O-18NL6nb7rHFEDC5aLRYDDCHNVT96lIlbELHOIlmfuoxoOLy46n8BKrAO3ipF5l69")` } }></div>
                                <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 dark:bg-slate-900/90 rounded-lg backdrop-blur-sm">
                                    <p className="text-[10px] font-bold text-primary uppercase tracking-wide flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px] fill-1">eco</span> High Fiber
                                    </p>
                                </div>
                            </div>
                            <div className="px-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold">Mediterranean Lentil Bowl</h3>
                                    <span className="text-slate-300 material-symbols-outlined text-[20px] cursor-pointer">bookmark</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium">
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                                        310 kcal
                                    </div>
                                    <span className="size-1 rounded-full bg-slate-300"></span>
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">timer</span>
                                        10 min
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/*  Card 3  */}
                        <div className="flex flex-col gap-3 rounded-2xl min-w-[260px] bg-white dark:bg-slate-800 p-3 shadow-md border border-slate-100 dark:border-slate-800">
                            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden">
                                <div className="absolute inset-0 bg-center bg-no-repeat bg-cover" data-alt="Colorful vegetable and tofu stir fry" style={ { backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuD4CYMYwslJgzJEJCLxUs2u7MjlFTYPZ5jsMSsAEQdoKeDmDZoJvo9mBfUVu917seZF7y9-IrDJj-_IA4fDrun48cyTPp40LmihWrKc5ipDQeHym6x3GPvsrHCmP7NqLmyAyRaWwRyMJrZaq-5rSqUuGKbjzbJA_mMGRtospRN6z2ZMLzIirgwE6SfVc0c7f6KA2iO5nxfPSq2Q5OchjvBDsBJNqNTSIhpa9g252rn0V5xu3585QVy3_qmBY0ump_52RZ18mGue_xqR")` } }></div>
                                <div className="absolute top-2 left-2 px-2 py-1 bg-white/90 dark:bg-slate-900/90 rounded-lg backdrop-blur-sm">
                                    <p className="text-[10px] font-bold text-orange-500 uppercase tracking-wide flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px] fill-1">health_and_safety</span> Allergy-Safe
                                    </p>
                                </div>
                            </div>
                            <div className="px-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold">Rainbow Tofu Stir-fry</h3>
                                    <span className="text-slate-300 material-symbols-outlined text-[20px] cursor-pointer">bookmark</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium">
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                                        290 kcal
                                    </div>
                                    <span className="size-1 rounded-full bg-slate-300"></span>
                                    <div className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[14px]">timer</span>
                                        12 min
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/*  Follow-up Prompt  */}
                    <div className="flex items-start gap-3">
                        <div className="bg-primary/10 flex items-center justify-center rounded-full size-10 shrink-0 border border-primary/20">
                            <span className="material-symbols-outlined text-primary text-[20px]">smart_toy</span>
                        </div>
                        <div className="flex flex-1 flex-col gap-1.5 items-start">
                            <div className="text-sm font-medium leading-relaxed max-w-[85%] rounded-2xl rounded-tl-none px-4 py-3 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-800">
                                Would you like the full recipe for any of these, or should I swap one for a vegan option?
                            </div>
                        </div>
                    </div>
                </div>
                {/*  Input Area  */}
                <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 pb-8 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full overflow-hidden shrink-0 border-2 border-primary/20">
                            <div className="w-full h-full bg-slate-200 bg-cover bg-center" data-alt="User profile avatar" style={ { backgroundImage: `url("https://lh3.googleusercontent.com/aida-public/AB6AXuBlB6YXkTqHhBFTyGKV0J8rbibuXWRELcdZ-TkAggJdlmCmqg9oa-RbgJG0FdfOmZmI7KupO0x0EJH9mrwhsSZFsAGFFgRiN3Fhn3uuNvxyvqYLoZA2apkt6RMJ7vGvPfRzJBBZRff0z5_pYeZh9nUSoW7EQj5s1vuER1XcwbVH9ujM7zTBe6LeyXP_W8I0N1fArx6QRZ_a3vCiE2CvYXysx-ZFwatSKDRXlGBKKGgW1RzblxXisepd8cb7tepiXhLC3gK_dJqPXRxc")` } }></div>
                        </div>
                        <div className="relative flex-1">
                            <input className="w-full h-12 pl-4 pr-24 rounded-full border-none bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-primary/50 text-sm font-medium placeholder:text-slate-400" placeholder="Ask about these recipes..." type="text" />
                            <div className="absolute right-2 top-1.5 flex items-center gap-1">
                                <button className="size-9 flex items-center justify-center text-slate-400 hover:text-primary transition-colors">
                                    <span className="material-symbols-outlined text-[22px]">photo_camera</span>
                                </button>
                                <button className="size-9 flex items-center justify-center text-slate-400 hover:text-primary transition-colors">
                                    <span className="material-symbols-outlined text-[22px]">mic</span>
                                </button>
                            </div>
                        </div>
                        <button className="size-12 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                            <span className="material-symbols-outlined text-[24px]">send</span>
                        </button>
                    </div>
                </div>
                {/*  Tab Bar  */}
                <BottomNav current="Recommendations" setScreen={setScreen} />
            </div>
        </>
    );
}
