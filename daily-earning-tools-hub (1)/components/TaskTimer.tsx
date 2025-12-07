import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';

interface TaskTimerProps {
    isOpen: boolean;
    duration: number; // in seconds
    onClaim: () => void;
    onClose: () => void;
    reward: number;
    title: string;
}

export const TaskTimer: React.FC<TaskTimerProps> = ({ isOpen, duration, onClaim, onClose, reward, title }) => {
    const [timeLeft, setTimeLeft] = useState(duration);
    const [isComplete, setIsComplete] = useState(false);
    const [isClaiming, setIsClaiming] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTimeLeft(duration);
            setIsComplete(false);
            setIsClaiming(false);

            const timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        setIsComplete(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [isOpen, duration]);

    const handleClaim = async () => {
        setIsClaiming(true);
        // Add small artificial delay for better UX feeling
        setTimeout(() => {
            onClaim();
        }, 1000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={!isComplete ? undefined : onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-sm bg-[#0F1429] border border-neon-aqua/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,255,246,0.1)] overflow-hidden"
                    >
                        {/* Decorative background glow */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-purple to-neon-aqua" />

                        <div className="text-center space-y-6">
                            
                            {!isComplete ? (
                                <>
                                    <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="64" cy="64" r="60" stroke="#1f2937" strokeWidth="8" fill="transparent" />
                                            <motion.circle 
                                                cx="64" cy="64" r="60" 
                                                stroke="#00FFF6" 
                                                strokeWidth="8" 
                                                fill="transparent"
                                                strokeLinecap="round"
                                                strokeDasharray="377"
                                                strokeDashoffset={377 - (377 * (duration - timeLeft)) / duration}
                                                initial={{ strokeDashoffset: 377 }}
                                                animate={{ strokeDashoffset: 377 - (377 * (duration - timeLeft)) / duration }}
                                                transition={{ duration: 1, ease: "linear" }}
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-3xl font-bold font-mono">{timeLeft}</span>
                                            <span className="text-[10px] text-gray-400 uppercase">Seconds</span>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <h3 className="font-bold text-lg mb-1">Checking Verification...</h3>
                                        <p className="text-sm text-gray-400">Keep the site open to earn rewards.</p>
                                    </div>

                                    <div className="flex items-center justify-center gap-2 text-xs text-yellow-500 bg-yellow-500/10 py-2 rounded-lg">
                                        <Clock size={14} className="animate-pulse" />
                                        Do not close the browser tab
                                    </div>
                                </>
                            ) : (
                                <>
                                    <motion.div 
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto border border-green-500/50"
                                    >
                                        <CheckCircle size={48} className="text-green-500" />
                                    </motion.div>

                                    <div>
                                        <h3 className="font-bold text-2xl text-white mb-2">Task Completed!</h3>
                                        <p className="text-gray-400">You earned {reward} coins for {title}</p>
                                    </div>

                                    <button 
                                        onClick={handleClaim}
                                        disabled={isClaiming}
                                        className="w-full py-4 bg-gradient-to-r from-neon-aqua to-neon-blue rounded-xl font-bold text-black text-lg hover:shadow-[0_0_20px_rgba(0,255,246,0.4)] transition-all flex items-center justify-center gap-2"
                                    >
                                        {isClaiming ? <Loader2 className="animate-spin" /> : 'Claim Reward'}
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};