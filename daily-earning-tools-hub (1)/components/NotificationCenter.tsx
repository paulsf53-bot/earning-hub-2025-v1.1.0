import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Calendar, AlertTriangle, PartyPopper, DollarSign, Info, CheckCircle2 } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { AppNotification } from '../types';

export const NotificationCenter: React.FC = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedNotif, setSelectedNotif] = useState<AppNotification | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Fetch Notifications for logged-in user
    useEffect(() => {
        if (!user?.id) return;

        const q = query(
            collection(db, 'notifications'),
            where('targetUserIds', 'array-contains', user.id),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
            setNotifications(data);
        }, (error) => {
            console.warn("Offline mode: Notifications unavailable", error);
            // Optional: Set mock notifications for demo
            setNotifications([
                {
                    id: 'demo1',
                    type: 'Congratulations',
                    title: 'Welcome (Demo)',
                    description: 'Welcome to the platform! This is a demo notification since the backend is unreachable.',
                    targetUserIds: [user.id],
                    readBy: [],
                    createdAt: new Date().toISOString()
                }
            ]);
        });

        return () => unsubscribe();
    }, [user?.id]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.filter(n => !n.readBy.includes(user?.id || '')).length;

    const handleMarkAsRead = async (notif: AppNotification) => {
        if (!user?.id) return;
        // Optimistic update
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, readBy: [...n.readBy, user.id] } : n));
        
        if (!notif.readBy.includes(user.id)) {
            try {
                const notifRef = doc(db, 'notifications', notif.id);
                await updateDoc(notifRef, {
                    readBy: arrayUnion(user.id)
                });
            } catch (e) {
                console.warn("Offline mode: Read status local only");
            }
        }
    };

    const handleSelect = (notif: AppNotification) => {
        setSelectedNotif(notif);
        handleMarkAsRead(notif);
        setIsOpen(false);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Warning': return <AlertTriangle className="text-red-500" size={20} />;
            case 'Congratulations': return <PartyPopper className="text-yellow-400" size={20} />;
            case 'Withdraw': return <DollarSign className="text-green-400" size={20} />;
            case 'Event': return <Calendar className="text-neon-purple" size={20} />;
            default: return <Info className="text-neon-aqua" size={20} />;
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            {/* Bell Icon */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-300 hover:text-white transition-colors"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center font-bold text-white border border-[#0a0f24]">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown List */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full right-0 mt-2 w-80 md:w-96 bg-[#0F1429] border border-white/20 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <h3 className="font-bold">Notifications</h3>
                            <span className="text-xs text-gray-400">{unreadCount} Unread</span>
                        </div>
                        
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center text-gray-500 text-sm">
                                    No notifications yet.
                                </div>
                            ) : (
                                notifications.map(notif => {
                                    const isRead = notif.readBy.includes(user?.id || '');
                                    return (
                                        <div 
                                            key={notif.id}
                                            onClick={() => handleSelect(notif)}
                                            className={`p-4 border-b border-white/5 flex gap-3 hover:bg-white/5 transition-colors cursor-pointer ${!isRead ? 'bg-neon-aqua/5' : ''}`}
                                        >
                                            <div className={`mt-1 flex-shrink-0 ${!isRead ? 'animate-pulse' : ''}`}>
                                                {getIcon(notif.type)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className={`text-sm font-bold ${!isRead ? 'text-white' : 'text-gray-400'}`}>
                                                        {notif.title}
                                                    </h4>
                                                    {!isRead && <div className="w-2 h-2 bg-neon-aqua rounded-full" />}
                                                </div>
                                                <p className="text-xs text-gray-400 line-clamp-2">{notif.description}</p>
                                                <span className="text-[10px] text-gray-600 mt-2 block">
                                                    {new Date(notif.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedNotif && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#0F1429] border border-white/20 w-full max-w-md rounded-3xl overflow-hidden relative shadow-[0_0_50px_rgba(0,0,0,0.5)]"
                        >
                            <button 
                                onClick={() => setSelectedNotif(null)}
                                className="absolute top-4 right-4 p-2 bg-black/40 rounded-full text-white hover:bg-red-500 transition-colors z-10"
                            >
                                <X size={18} />
                            </button>

                            {/* Header Image or Gradient */}
                            {selectedNotif.image ? (
                                <div className="h-48 w-full bg-gray-800">
                                    <img src={selectedNotif.image} alt="Notification" className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className={`h-24 w-full flex items-center justify-center bg-gradient-to-r ${
                                    selectedNotif.type === 'Warning' ? 'from-red-900 to-red-600' : 
                                    selectedNotif.type === 'Congratulations' ? 'from-yellow-600 to-yellow-400' :
                                    selectedNotif.type === 'Withdraw' ? 'from-green-800 to-green-600' :
                                    'from-neon-blue to-neon-purple'
                                }`}>
                                    {getIcon(selectedNotif.type)}
                                </div>
                            )}

                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                                        selectedNotif.type === 'Warning' ? 'border-red-500 text-red-400 bg-red-500/10' :
                                        'border-white/20 text-gray-400 bg-white/5'
                                    }`}>
                                        {selectedNotif.type.toUpperCase()}
                                    </span>
                                    <span className="text-xs text-gray-500">{new Date(selectedNotif.createdAt).toLocaleString()}</span>
                                </div>

                                <h2 className="text-2xl font-bold mb-4">{selectedNotif.title}</h2>
                                <p className="text-gray-300 leading-relaxed text-sm whitespace-pre-wrap">
                                    {selectedNotif.description}
                                </p>

                                {selectedNotif.type === 'Withdraw' && selectedNotif.withdrawAmount && (
                                    <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-black font-bold">
                                            $
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Amount Processed</p>
                                            <p className="text-xl font-bold text-green-400">{selectedNotif.withdrawAmount}</p>
                                        </div>
                                    </div>
                                )}

                                <button 
                                    onClick={() => setSelectedNotif(null)}
                                    className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-sm transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};