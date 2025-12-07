import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    User, Mail, Lock, Fingerprint, ChevronRight, Shield, 
    Zap, Trophy, Target, Share2, Settings, LogOut, Award,
    Wallet, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import { CountUp } from '../components/CountUp';
import { Achievement, WithdrawRequest } from '../types';
import { useAuth } from '../context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { WithdrawPanel } from '../components/WithdrawPanel';

// --- Dashboard Component ---
const DashboardView: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
    const { user } = useAuth();
    const { users } = useAdmin();
    const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
    const [history, setHistory] = useState<WithdrawRequest[]>([]);

    // Load history
    useEffect(() => {
        const stored = localStorage.getItem('withdraw_history');
        if (stored) {
            setHistory(JSON.parse(stored));
        }
    }, [isWithdrawOpen]); // Reload when panel closes (onSuccess usually triggers close)

    // Calculate Rank
    // Fallback if users list from AdminContext isn't synced with Firestore yet
    const sorted = [...users].sort((a,b) => b.points - a.points);
    const rankIndex = sorted.findIndex(u => u.id === user?.id);
    const rank = rankIndex !== -1 ? rankIndex + 1 : '-';

    const achievements: Achievement[] = [
        { id: '1', title: 'Early Adopter', icon: Shield, color: '#00FFF6', unlocked: true, progress: 100 },
        { id: '2', title: 'Task Master', icon: Target, color: '#A020F0', unlocked: (user?.points || 0) > 200, progress: Math.min(100, (user?.points || 0)/2) },
        { id: '3', title: 'Coin Whale', icon: Trophy, color: '#FFD700', unlocked: (user?.coins || 0) > 1000, progress: Math.min(100, (user?.coins || 0)/10) },
        { id: '4', title: 'Speed Demon', icon: Zap, color: '#FF0055', unlocked: false, progress: 30 },
    ];
    
    const unlockedCount = achievements.filter(a => a.unlocked).length;

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
        >
            <WithdrawPanel 
                isOpen={isWithdrawOpen} 
                onClose={() => setIsWithdrawOpen(false)} 
                onSuccess={() => {}}
            />

            {/* Header / Hero */}
            <div className="bg-glass-white border border-glass-border rounded-3xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-neon-aqua/10 blur-[50px] rounded-full" />
                
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-r from-neon-aqua to-neon-purple">
                            <img src={user?.avatar || "https://picsum.photos/seed/user/200/200"} className="w-full h-full rounded-full border-4 border-[#0F1429]" alt="User" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-[#0F1429] p-1 rounded-full">
                            <div className="bg-neon-purple px-2 py-0.5 rounded-full text-[10px] font-bold border border-white/20">
                                LVL {user?.level || 1}
                            </div>
                        </div>
                    </div>
                    
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-bold">{user?.name || 'Operative'}</h2>
                        <p className="text-gray-400 text-sm mb-3">{user?.status === 'active' ? 'Elite Member' : 'Recruit'} • Online</p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2">
                            {user?.isVerified && (
                                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs flex items-center gap-1">
                                    <Shield size={12} className="text-neon-aqua" /> Verified
                                </span>
                            )}
                            {user?.isPro && (
                                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs flex items-center gap-1">
                                    <Zap size={12} className="text-yellow-400" /> Pro Plan
                                </span>
                            )}
                             {user?.isBlocked && (
                                <span className="px-3 py-1 bg-red-500/10 border border-red-500/50 text-red-400 rounded-lg text-xs flex items-center gap-1">
                                    <Lock size={12} /> Restricted
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Stats & Withdraw */}
                <div className="mt-8 pt-6 border-t border-white/10">
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="text-center">
                            <p className="text-xs text-gray-500 uppercase font-bold">XP</p>
                            <p className="text-xl font-bold text-neon-aqua"><CountUp end={user?.points || 0} separator="," /></p>
                        </div>
                        <div className="text-center border-l border-white/10 border-r">
                            <p className="text-xs text-gray-500 uppercase font-bold">Coins</p>
                            <p className="text-xl font-bold text-white"><CountUp end={user?.coins || 0} /></p>
                        </div>
                        <div className="text-center">
                            <p className="text-xs text-gray-500 uppercase font-bold">Rank</p>
                            <p className="text-xl font-bold text-neon-purple">#{rank}</p>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setIsWithdrawOpen(true)}
                        className="w-full py-3 bg-neon-aqua text-black font-bold rounded-xl hover:bg-white transition-colors flex items-center justify-center gap-2 shadow-neon-aqua"
                    >
                        <Wallet size={18} /> Withdraw Now
                    </button>
                </div>
            </div>

            {/* Withdraw History Table */}
            {history.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 overflow-hidden">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-gray-400" /> Withdrawal History
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase bg-black/20">
                                <tr>
                                    <th className="px-4 py-3 rounded-l-lg">Method</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3 rounded-r-lg text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((item) => (
                                    <tr key={item.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                        <td className="px-4 py-3 font-bold">{item.method}</td>
                                        <td className="px-4 py-3">
                                            <div className="font-bold text-white">{item.convertedAmount}</div>
                                            <div className="text-[10px] text-gray-500">{item.amount.toLocaleString()} coins</div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-400">{new Date(item.date).toLocaleDateString()}</td>
                                        <td className="px-4 py-3 text-right">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold ${
                                                item.status === 'Approved' ? 'bg-green-500/20 text-green-400' :
                                                item.status === 'Rejected' ? 'bg-red-500/20 text-red-400' :
                                                'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                                {item.status === 'Approved' && <CheckCircle2 size={12} />}
                                                {item.status === 'Rejected' && <XCircle size={12} />}
                                                {item.status === 'Pending' && <Clock size={12} />}
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Achievements */}
            <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Award className="text-yellow-500" size={20} /> Achievements
                    </h3>
                    <span className="text-xs text-gray-400">{unlockedCount}/{achievements.length} Unlocked</span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {achievements.map((badge) => (
                        <div key={badge.id} className={`bg-white/5 border ${badge.unlocked ? 'border-neon-aqua/50 bg-neon-aqua/5' : 'border-white/5'} p-3 rounded-2xl flex flex-col items-center text-center gap-2 group hover:bg-white/10 transition-colors`}>
                            <div className={`p-2 rounded-full ${badge.unlocked ? 'bg-gradient-to-br from-white/10 to-transparent shadow-[0_0_15px_rgba(0,255,246,0.2)]' : 'bg-black/40 grayscale opacity-50'}`}>
                                <badge.icon size={24} style={{ color: badge.unlocked ? badge.color : '#fff' }} />
                            </div>
                            <div>
                                <h4 className={`text-xs font-bold ${badge.unlocked ? 'text-white' : 'text-gray-500'}`}>{badge.title}</h4>
                                {!badge.unlocked && (
                                    <div className="w-12 h-1 bg-gray-700 rounded-full mt-2 mx-auto overflow-hidden">
                                        <div className="h-full bg-gray-500" style={{ width: `${badge.progress}%` }} />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Referral Section */}
            <div className="bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 border border-neon-purple/30 p-6 rounded-2xl">
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h3 className="font-bold text-lg">Invite Agents</h3>
                        <p className="text-xs text-gray-400">Earn 10% lifetime commission.</p>
                    </div>
                    <Share2 className="text-neon-purple" />
                </div>
                
                <div className="flex gap-2">
                    <div className="flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-xs font-mono text-gray-300 flex items-center justify-between">
                        <span>https://hub.io/r/{user?.name || 'agent'}</span>
                    </div>
                    <button className="bg-neon-purple text-white px-4 rounded-xl font-bold text-xs hover:bg-neon-purple/80 transition-colors">
                        Copy
                    </button>
                </div>
            </div>

            {/* Settings & Logout */}
            <div className="space-y-2">
                <button className="w-full bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                        <Settings size={20} className="text-gray-400" />
                        <span className="font-medium">System Preferences</span>
                    </div>
                    <ChevronRight size={16} className="text-gray-500" />
                </button>
                <button 
                    onClick={onLogout}
                    className="w-full bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center justify-between hover:bg-red-500/20 transition-colors group"
                >
                    <div className="flex items-center gap-3">
                        <LogOut size={20} className="text-red-400" />
                        <span className="font-medium text-red-400 group-hover:text-red-300">Disconnect Session</span>
                    </div>
                </button>
            </div>
        </motion.div>
    );
};

export const Profile: React.FC = () => {
    const { isAuthenticated, logout } = useAuth();

    // Since Profile is a protected route, isAuthenticated should theoretically be true here.
    // However, if accessed directly, ProtectedRoute wrapper handles the redirect.
    // We just render the dashboard view here.
    
    return (
        <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto">
            <AnimatePresence mode="wait">
                <DashboardView key="dashboard" onLogout={logout} />
            </AnimatePresence>
        </div>
    );
};