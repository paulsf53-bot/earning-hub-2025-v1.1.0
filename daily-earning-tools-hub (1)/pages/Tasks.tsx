import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Clock, ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CountUp } from '../components/CountUp';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { TaskTimer } from '../components/TaskTimer';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Task } from '../types';
import { TASKS as DEFAULT_TASKS } from '../constants';

export const Tasks: React.FC = () => {
    const { isAuthenticated, user, gainRewards } = useAuth();
    const navigate = useNavigate();
    
    // State
    const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [isTimerOpen, setIsTimerOpen] = useState(false);
    
    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Fetch All Tasks
                const tasksRef = collection(db, 'tasks');
                const tasksSnap = await getDocs(tasksRef);
                const allTasks = tasksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));

                // 2. Fetch User Completed Tasks
                let completedTaskIds: string[] = [];
                if (user?.id) {
                    const userTasksRef = collection(db, 'userTasks');
                    const q = query(userTasksRef, where("userId", "==", user.id), where("completed", "==", true));
                    const userTasksSnap = await getDocs(q);
                    completedTaskIds = userTasksSnap.docs.map(doc => doc.data().taskId);
                }

                // 3. Filter
                // If firestore returns empty (e.g. freshly created or offline), use defaults if not empty
                const sourceTasks = allTasks.length > 0 ? allTasks : DEFAULT_TASKS;
                const filtered = sourceTasks.filter(t => !completedTaskIds.includes(t.id));
                setAvailableTasks(filtered);
            } catch (error) {
                console.warn("Offline mode: Loading default tasks");
                // Fallback to constants
                setAvailableTasks(DEFAULT_TASKS);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user?.id]);

    const handleStartTask = (task: Task) => {
        if (!isAuthenticated) {
            navigate('/profile'); // prompt login
            return;
        }

        // 1. Open URL
        if (task.url) {
            window.open(task.url, '_blank');
        }

        // 2. Start Timer
        setActiveTask(task);
        setIsTimerOpen(true);
    };

    const handleClaimReward = async () => {
        if (!activeTask || !user) return;

        try {
            // 1. Update Firestore: User Task History
            const userTaskRef = doc(db, 'userTasks', `${user.id}_${activeTask.id}`);
            await setDoc(userTaskRef, {
                userId: user.id,
                taskId: activeTask.id,
                completed: true,
                claimedAt: new Date().toISOString(),
                reward: activeTask.reward
            });
        } catch (error) {
            console.warn("Offline mode: Task claim simulated");
        }

        // 2. Update Firestore: User Balance (Context helper)
        await gainRewards(50, activeTask.reward); // 50 XP default

        // 3. UI Updates
        setAvailableTasks(prev => prev.filter(t => t.id !== activeTask.id));
        setIsTimerOpen(false);
        setActiveTask(null);

        // 4. Celebration
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#00FFF6', '#A020F0']
        });
    };

    // Calculate Progress
    const xp = user?.points || 0;
    const level = user?.level || 1;
    const nextLevelXp = level * 1000;
    const currentLevelBaseXp = (level - 1) * 1000;
    const progressPercent = Math.min(100, ((xp - currentLevelBaseXp) / 1000) * 100);
    const xpToNext = nextLevelXp - xp;

    return (
        <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto">
             
             {/* Timer Modal */}
             {activeTask && (
                 <TaskTimer 
                    isOpen={isTimerOpen}
                    duration={activeTask.duration || 30}
                    title={activeTask.title}
                    reward={activeTask.reward}
                    onClaim={handleClaimReward}
                    onClose={() => setIsTimerOpen(false)}
                 />
             )}

             <div className="mb-8 relative overflow-hidden bg-gradient-to-r from-neon-grape to-neon-purple rounded-2xl p-6 shadow-neon-purple">
                <div className="relative z-10">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-bold uppercase opacity-80">Daily Progress</span>
                        <span className="text-xl font-bold">
                            Level <CountUp end={level} duration={1000} />
                        </span>
                    </div>
                    <div className="h-3 bg-black/30 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="h-full bg-neon-aqua shadow-[0_0_10px_#00FFF6]"
                        />
                    </div>
                    <p className="text-xs mt-2 opacity-80">
                        <CountUp end={xpToNext} duration={1000} separator="," /> XP to next level
                    </p>
                </div>
                {/* Decorative circles */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
             </div>

             <div className="flex items-center justify-between mb-4">
                 <h3 className="text-xl font-bold">Available Tasks</h3>
                 <span className="text-xs bg-white/10 px-2 py-1 rounded-lg text-gray-400">
                     {availableTasks.length} Available
                 </span>
             </div>

             {loading ? (
                 <div className="flex justify-center py-20">
                     <RefreshCw className="animate-spin text-neon-aqua" />
                 </div>
             ) : availableTasks.length === 0 ? (
                 <div className="text-center py-10 text-gray-500 bg-white/5 border border-white/10 rounded-2xl border-dashed">
                     <div className="flex justify-center mb-2">
                         <CheckCircle2 size={40} className="text-gray-600" />
                     </div>
                     <p>All tasks completed!</p>
                     <p className="text-xs mt-1">Check back later for new rewards.</p>
                 </div>
             ) : (
                 <div className="space-y-4">
                    {availableTasks.map((task, i) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-4 rounded-2xl border bg-glass-white border-glass-border flex items-center justify-between group hover:border-neon-aqua/50 transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-full bg-white/5 text-gray-400 group-hover:text-neon-aqua group-hover:bg-neon-aqua/10 transition-colors">
                                    <Circle size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-white group-hover:text-neon-aqua transition-colors">{task.title}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-xs font-bold text-yellow-400">+{task.reward} Coins</span>
                                        {task.duration && (
                                            <span className="text-[10px] flex items-center gap-1 text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">
                                                <Clock size={10} /> {task.duration}s
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={() => handleStartTask(task)}
                                className="px-4 py-2 bg-neon-blue border border-neon-aqua/30 text-neon-aqua text-xs font-bold rounded-lg hover:bg-neon-aqua hover:text-black transition-all flex items-center gap-2"
                            >
                                {isAuthenticated ? 'Start' : 'Login'} <ExternalLink size={12} />
                            </button>
                        </motion.div>
                    ))}
                 </div>
             )}
        </div>
    );
};