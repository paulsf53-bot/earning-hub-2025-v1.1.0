import React, { useState, useEffect } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import { Coins, Zap, History, RotateCcw, Award, Ticket, Lock, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';

// --- Types & Constants ---

type RewardType = 'COIN' | 'XP' | 'TEXT' | 'JACKPOT';

interface Segment {
  id: string;
  label: string;
  type: RewardType;
  value: number; // Amount for Coin/XP, 0 for Text
  color: string;
  textColor: string;
  weight: number; // For probability
}

interface SpinHistoryItem {
  id: string;
  timestamp: number;
  result: string;
  type: RewardType;
  amount: number;
}

const SEGMENTS: Segment[] = [
  { id: '1', label: '10 Coins', type: 'COIN', value: 10, color: '#0a0f24', textColor: '#00FFF6', weight: 20 },
  { id: '2', label: '20 XP', type: 'XP', value: 20, color: '#4d2cff', textColor: '#fff', weight: 15 },
  { id: '3', label: '50 Coins', type: 'COIN', value: 50, color: '#0a0f24', textColor: '#A020F0', weight: 10 },
  { id: '4', label: 'Mystery', type: 'TEXT', value: 0, color: '#FF0055', textColor: '#fff', weight: 5 },
  { id: '5', label: '5 Coins', type: 'COIN', value: 5, color: '#0a0f24', textColor: '#00FFF6', weight: 25 },
  { id: '6', label: '100 XP', type: 'XP', value: 100, color: '#A020F0', textColor: '#fff', weight: 5 },
  { id: '7', label: '25 Coins', type: 'COIN', value: 25, color: '#0a0f24', textColor: '#00FFF6', weight: 15 },
  { id: '8', label: 'Bad Luck', type: 'TEXT', value: 0, color: '#333', textColor: '#aaa', weight: 10 },
  { id: '9', label: '100 Coins', type: 'COIN', value: 100, color: '#0a0f24', textColor: '#A020F0', weight: 5 },
  { id: '10', label: '50 XP', type: 'XP', value: 50, color: '#4d2cff', textColor: '#fff', weight: 10 },
  { id: '11', label: 'JACKPOT', type: 'JACKPOT', value: 500, color: '#FFD700', textColor: '#000', weight: 1 },
  { id: '12', label: '10 XP', type: 'XP', value: 10, color: '#0a0f24', textColor: '#fff', weight: 20 },
];

const WHEEL_SIZE = 400;

export const Spin: React.FC = () => {
  const controls = useAnimation();
  const navigate = useNavigate();
  const { isAuthenticated, gainRewards } = useAuth();
  const { config } = useAdmin(); // Global Config for Limit
  
  // State
  const [spinning, setSpinning] = useState(false);
  const [spinsLeft, setSpinsLeft] = useState(config.dailySpinLimit);
  const [history, setHistory] = useState<SpinHistoryItem[]>([]);
  const [winResult, setWinResult] = useState<Segment | null>(null);
  const [rotation, setRotation] = useState(0);

  // Initialize Data from LocalStorage
  useEffect(() => {
    // 1. Check Daily Limit
    const today = new Date().toISOString().split('T')[0];
    const storedDaily = localStorage.getItem('daily_spin_data');
    
    if (storedDaily) {
      const data = JSON.parse(storedDaily);
      if (data.date === today) {
        setSpinsLeft(data.count);
      } else {
        // New day, reset
        localStorage.setItem('daily_spin_data', JSON.stringify({ date: today, count: config.dailySpinLimit }));
        setSpinsLeft(config.dailySpinLimit);
      }
    } else {
      localStorage.setItem('daily_spin_data', JSON.stringify({ date: today, count: config.dailySpinLimit }));
      setSpinsLeft(config.dailySpinLimit);
    }

    // 2. Load History
    const storedHistory = localStorage.getItem('spin_history');
    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, [config.dailySpinLimit]);

  const saveHistory = (item: SpinHistoryItem) => {
    const newHistory = [item, ...history].slice(0, 50); // Keep last 50
    setHistory(newHistory);
    localStorage.setItem('spin_history', JSON.stringify(newHistory));
  };

  const updateDailyLimit = (newCount: number) => {
    setSpinsLeft(newCount);
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem('daily_spin_data', JSON.stringify({ date: today, count: newCount }));
  };

  // Weighted Random Selection
  const pickSegment = () => {
    const totalWeight = SEGMENTS.reduce((sum, seg) => sum + seg.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const seg of SEGMENTS) {
      if (random < seg.weight) return seg;
      random -= seg.weight;
    }
    return SEGMENTS[0];
  };

  const handleSpin = async () => {
    if (!isAuthenticated) {
      navigate('/profile');
      return;
    }
    if (spinning || spinsLeft <= 0) return;

    setSpinning(true);
    setWinResult(null);

    // 1. Deduct Spin
    const newLimit = spinsLeft - 1;
    updateDailyLimit(newLimit);

    // 2. Determine Winner
    const winner = pickSegment();
    const winnerIndex = SEGMENTS.findIndex(s => s.id === winner.id);
    
    // 3. Calculate Rotation
    const segmentAngle = 360 / SEGMENTS.length; // 30
    const sliceCenter = segmentAngle * winnerIndex + (segmentAngle / 2); // Center of the winning slice in wheel-space
    
    const baseRotation = 360 * 5; // 5 full spins
    const targetAngle = 270 - sliceCenter; 
    const finalRotation = rotation + baseRotation + (360 - (rotation % 360)) + targetAngle;
    
    const fuzzy = (Math.random() - 0.5) * (segmentAngle * 0.8);

    await controls.start({
      rotate: finalRotation + fuzzy,
      transition: { duration: 4.5, ease: [0.2, 0.8, 0.2, 1] } 
    });

    setRotation(finalRotation + fuzzy);
    setSpinning(false);
    setWinResult(winner);

    // 4. Grant Rewards
    if (winner.value > 0) {
      const isCoin = winner.type === 'COIN' || winner.type === 'JACKPOT';
      gainRewards(isCoin ? 0 : winner.value, isCoin ? winner.value : 0);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [winner.color, winner.textColor]
      });
    }

    // 5. Save History
    saveHistory({
      id: Date.now().toString(),
      timestamp: Date.now(),
      result: winner.label,
      type: winner.type,
      amount: winner.value
    });
  };

  // SVG Helper to create pie slices
  const createSlicePath = (index: number, total: number, radius: number) => {
    const startAngle = (index * 360) / total;
    const endAngle = ((index + 1) * 360) / total;
    
    // Convert to radians
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = radius + radius * Math.cos(startRad);
    const y1 = radius + radius * Math.sin(startRad);
    const x2 = radius + radius * Math.cos(endRad);
    const y2 = radius + radius * Math.sin(endRad);

    return `M ${radius} ${radius} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-8">
         <h1 className="text-4xl font-black italic bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">
            LUCKY SPIN
         </h1>
         <div className="flex justify-center items-center gap-2 mt-2">
            <Ticket className="text-neon-aqua" size={16} />
            <p className="text-sm font-bold text-gray-300">
               <span className={spinsLeft > 0 ? 'text-neon-aqua' : 'text-red-500'}>{spinsLeft}</span>/{config.dailySpinLimit} Daily Spins Left
            </p>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-center lg:items-start justify-center">
         
         {/* --- WHEEL SECTION --- */}
         <div className="relative">
            {/* Pointer */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20 filter drop-shadow-[0_0_10px_rgba(255,215,0,0.8)]">
                <div className="w-10 h-12 bg-gradient-to-b from-yellow-300 to-yellow-600 clip-path-polygon-[50%_100%,_0_0,_100%_0]" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
            </div>

            {/* Wheel Container */}
            <div className="relative w-[340px] h-[340px] md:w-[450px] md:h-[450px]">
                <motion.div
                    animate={controls}
                    className="w-full h-full rounded-full border-4 border-white/10 shadow-[0_0_80px_rgba(160,32,240,0.2)] bg-[#0F1429] relative overflow-hidden"
                >
                    <svg viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`} className="w-full h-full transform rotate-0">
                        {SEGMENTS.map((seg, i) => (
                            <g key={seg.id}>
                                <path 
                                    d={createSlicePath(i, SEGMENTS.length, WHEEL_SIZE / 2)} 
                                    fill={seg.color}
                                    stroke="rgba(255,255,255,0.1)"
                                    strokeWidth="1"
                                />
                                {/* Text Label */}
                                <g transform={`translate(${WHEEL_SIZE/2}, ${WHEEL_SIZE/2}) rotate(${ (i * 360 / SEGMENTS.length) + (360 / SEGMENTS.length / 2) }) translate(${WHEEL_SIZE/2 - 60}, 0)`}>
                                     <text 
                                        x="0" 
                                        y="4" 
                                        fill={seg.textColor} 
                                        fontSize="14" 
                                        fontWeight="bold" 
                                        textAnchor="middle" 
                                        transform="rotate(90)" 
                                        style={{ fontFamily: 'Outfit, sans-serif' }}
                                     >
                                        {seg.label}
                                     </text>
                                </g>
                            </g>
                        ))}
                    </svg>

                    {/* Center Hub */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-neon-purple to-neon-blue rounded-full flex items-center justify-center shadow-lg z-10 border border-white/20">
                        <Zap className="text-white animate-pulse" />
                    </div>
                </motion.div>
            </div>

            {/* Spin Button */}
            <div className="mt-8 text-center">
                <button
                    onClick={handleSpin}
                    disabled={spinning || spinsLeft <= 0}
                    className={`
                        relative px-16 py-4 rounded-full font-black text-xl uppercase tracking-wider transition-all 
                        ${spinning || spinsLeft <= 0 
                            ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
                            : 'bg-gradient-to-r from-neon-aqua to-neon-blue text-white shadow-[0_0_30px_rgba(0,255,246,0.3)] hover:scale-105 border border-neon-aqua/50'
                        }
                    `}
                >
                    {spinning ? 'Good Luck...' : spinsLeft <= 0 ? 'No Spins Left' : 'SPIN NOW'}
                </button>
                {spinsLeft <= 0 && (
                     <p className="text-xs text-gray-500 mt-2 flex items-center justify-center gap-1">
                        <RotateCcw size={12} /> Resets tomorrow
                     </p>
                )}
            </div>
         </div>

         {/* --- HISTORY SECTION --- */}
         <div className="w-full lg:w-80 h-[500px] flex flex-col">
            <div className="bg-white/5 border border-white/10 rounded-t-2xl p-4 flex items-center justify-between">
                <h3 className="font-bold flex items-center gap-2">
                    <History size={18} className="text-neon-purple" /> Spin History
                </h3>
                <span className="text-xs bg-black/40 px-2 py-1 rounded text-gray-400">Last 50</span>
            </div>
            
            <div className="flex-1 bg-black/20 border-x border-b border-white/10 rounded-b-2xl overflow-y-auto p-2 space-y-2 custom-scrollbar">
                {history.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-2">
                        <RotateCcw size={24} className="opacity-20" />
                        <p className="text-sm">No spins yet.</p>
                    </div>
                ) : (
                    history.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    item.type === 'COIN' ? 'bg-yellow-500/20 text-yellow-500' :
                                    item.type === 'XP' ? 'bg-blue-500/20 text-blue-500' :
                                    item.type === 'JACKPOT' ? 'bg-purple-500/20 text-purple-500' :
                                    'bg-gray-700 text-gray-400'
                                }`}>
                                    {item.type === 'COIN' ? <Coins size={14} /> :
                                     item.type === 'XP' ? <Award size={14} /> :
                                     item.type === 'JACKPOT' ? <Star size={14} /> :
                                     <Ticket size={14} />}
                                </div>
                                <div className="flex flex-col">
                                    <span className={`text-sm font-bold ${
                                        item.type === 'JACKPOT' ? 'text-yellow-400' : 'text-white'
                                    }`}>{item.result}</span>
                                    <span className="text-[10px] text-gray-500">
                                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
         </div>

      </div>

      {/* --- RESULT POPUP --- */}
      <AnimatePresence>
        {winResult && !spinning && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                onClick={() => setWinResult(null)}
            >
                <motion.div 
                    initial={{ scale: 0.5, y: 50 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.5, y: 50 }}
                    className="bg-[#0F1429] border border-white/20 p-8 rounded-3xl text-center max-w-sm w-full shadow-[0_0_50px_rgba(160,32,240,0.5)] relative overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-neon-aqua to-neon-purple" />
                    
                    <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-4 border border-white/10">
                        {winResult.type === 'COIN' ? <Coins size={40} className="text-yellow-400" /> :
                         winResult.type === 'XP' ? <Zap size={40} className="text-neon-aqua" /> :
                         winResult.type === 'JACKPOT' ? <Star size={40} className="text-purple-500 animate-spin-slow" /> :
                         <Ticket size={40} className="text-gray-400" />}
                    </div>

                    <h2 className="text-2xl font-bold mb-1">
                        {winResult.type === 'TEXT' ? 'Wheel Says:' : 'Congratulations!'}
                    </h2>
                    
                    <p className={`text-3xl font-black mb-6 ${winResult.textColor ? `text-[${winResult.textColor}]` : 'text-white'}`}>
                        {winResult.label}
                    </p>

                    {winResult.type === 'TEXT' && winResult.label === 'Mystery' && (
                         <p className="text-sm text-gray-400 mb-6 italic">
                             "The digital oracle smiles upon you today. But not with money."
                         </p>
                    )}

                    <button 
                        onClick={() => setWinResult(null)}
                        className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors"
                    >
                        Awesome!
                    </button>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};