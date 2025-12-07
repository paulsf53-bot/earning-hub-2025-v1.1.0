import React from 'react';
import { motion } from 'framer-motion';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, Shield, Zap, Lock } from 'lucide-react';
import { CountUp } from '../components/CountUp';

export const Leaderboard: React.FC = () => {
    const { users } = useAdmin();
    const { user: currentUser } = useAuth();

    // Sort users by points
    const sortedUsers = [...users].sort((a, b) => b.points - a.points);
    const top3 = sortedUsers.slice(0, 3);
    const rest = sortedUsers.slice(3);

    return (
        <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto">
             <div className="text-center mb-10">
                <h2 className="text-3xl font-bold mb-2">Top Earners</h2>
                <p className="text-gray-400 text-sm">Season ends in 2d 14h</p>
             </div>

             <div className="flex justify-center items-end gap-4 mb-12">
                {/* #2 */}
                {top3[1] && (
                    <div className={`flex flex-col items-center gap-2 ${top3[1].isBlocked ? 'opacity-50 grayscale' : ''}`}>
                        <div className={`w-20 h-20 rounded-full border-2 p-1 relative ${top3[1].id === currentUser?.id ? 'border-neon-aqua shadow-neon-aqua' : 'border-gray-400'}`}>
                            <img src={top3[1].avatar} className="w-full h-full rounded-full object-cover grayscale" />
                            <div className="absolute -bottom-2 inset-x-0 flex justify-center"><span className="bg-gray-400 text-black text-xs font-bold px-2 rounded-full">#2</span></div>
                            {top3[1].isVerified && <div className="absolute top-0 right-0 bg-neon-aqua rounded-full p-1"><Shield size={10} className="text-black" fill="currentColor"/></div>}
                        </div>
                        <span className={`font-bold text-sm flex items-center gap-1 ${top3[1].id === currentUser?.id ? 'text-neon-aqua' : ''}`}>
                            {top3[1].name}
                            {top3[1].isBlocked && <Lock size={12} className="text-red-500" />}
                        </span>
                        <span className="text-neon-aqua text-xs font-mono">
                            <CountUp end={top3[1].points} duration={2000} />
                        </span>
                    </div>
                )}

                {/* #1 */}
                {top3[0] && (
                    <div className={`flex flex-col items-center gap-2 -mt-10 ${top3[0].isBlocked ? 'opacity-50 grayscale' : ''}`}>
                        <div className="relative">
                            <Trophy className="absolute -top-8 left-1/2 -translate-x-1/2 text-yellow-400 drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]" size={32} />
                            <div className={`w-28 h-28 rounded-full border-4 p-1 relative shadow-[0_0_30px_rgba(255,215,0,0.3)] bg-yellow-400/10 ${top3[0].id === currentUser?.id ? 'border-neon-aqua' : 'border-yellow-400'}`}>
                                <img src={top3[0].avatar} className="w-full h-full rounded-full object-cover" />
                                <div className="absolute -bottom-3 inset-x-0 flex justify-center"><span className="bg-yellow-400 text-black text-sm font-bold px-3 py-0.5 rounded-full">#1</span></div>
                                {top3[0].isVerified && <div className="absolute top-0 right-0 bg-neon-aqua rounded-full p-1 border-2 border-black"><Shield size={14} className="text-black" fill="currentColor"/></div>}
                            </div>
                        </div>
                        <span className={`font-bold text-lg flex items-center gap-1 ${top3[0].id === currentUser?.id ? 'text-neon-aqua' : 'text-yellow-400'}`}>
                            {top3[0].name}
                            {top3[0].isBlocked && <Lock size={14} className="text-red-500" />}
                        </span>
                        <span className="text-white font-bold font-mono">
                            <CountUp end={top3[0].points} duration={2500} />
                        </span>
                    </div>
                )}

                {/* #3 */}
                {top3[2] && (
                    <div className={`flex flex-col items-center gap-2 ${top3[2].isBlocked ? 'opacity-50 grayscale' : ''}`}>
                        <div className={`w-20 h-20 rounded-full border-2 p-1 relative ${top3[2].id === currentUser?.id ? 'border-neon-aqua shadow-neon-aqua' : 'border-orange-700'}`}>
                            <img src={top3[2].avatar} className="w-full h-full rounded-full object-cover sepia" />
                            <div className="absolute -bottom-2 inset-x-0 flex justify-center"><span className="bg-orange-700 text-white text-xs font-bold px-2 rounded-full">#3</span></div>
                            {top3[2].isVerified && <div className="absolute top-0 right-0 bg-neon-aqua rounded-full p-1"><Shield size={10} className="text-black" fill="currentColor"/></div>}
                        </div>
                        <span className={`font-bold text-sm flex items-center gap-1 ${top3[2].id === currentUser?.id ? 'text-neon-aqua' : ''}`}>
                            {top3[2].name}
                            {top3[2].isBlocked && <Lock size={12} className="text-red-500" />}
                        </span>
                        <span className="text-neon-aqua text-xs font-mono">
                            <CountUp end={top3[2].points} duration={2200} />
                        </span>
                    </div>
                )}
             </div>

             <div className="space-y-3">
                {rest.map((user, i) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`border rounded-xl p-4 flex items-center justify-between ${user.isBlocked ? 'bg-red-900/10 border-red-900/30 opacity-60' : 'bg-white/5 border-white/10'} ${user.id === currentUser?.id ? 'border-neon-aqua bg-neon-aqua/5' : ''}`}
                    >
                        <div className="flex items-center gap-4">
                            <span className="font-mono text-gray-500 w-6">#{i + 4}</span>
                            <img src={user.avatar} className="w-10 h-10 rounded-full bg-gray-700" />
                            <div>
                                <h4 className={`font-bold text-sm flex items-center gap-1 ${user.id === currentUser?.id ? 'text-neon-aqua' : ''}`}>
                                    {user.name}
                                    {user.isVerified && <Shield size={12} className="text-neon-aqua" fill="currentColor"/>}
                                    {user.isPro && <Zap size={12} className="text-yellow-400" fill="currentColor"/>}
                                    {user.isBlocked && <span className="text-[10px] text-red-500 border border-red-500 px-1 rounded">BLOCKED</span>}
                                    {user.id === currentUser?.id && <span className="text-[10px] bg-white/20 px-1 rounded">YOU</span>}
                                </h4>
                                <span className="text-xs text-neon-purple">Lvl {user.level}</span>
                            </div>
                        </div>
                        <span className="font-mono font-bold">
                            <CountUp end={user.points} duration={1500 + (i * 200)} />
                        </span>
                    </motion.div>
                ))}
             </div>
        </div>
    );
};