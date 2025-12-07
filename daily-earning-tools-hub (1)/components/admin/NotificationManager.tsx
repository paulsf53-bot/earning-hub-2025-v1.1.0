import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Send, Trash2, Users, AlertTriangle, PartyPopper, DollarSign, Calendar, Info, Search } from 'lucide-react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../firebase';
import { AppNotification, NotificationType } from '../../types';

export const NotificationManager: React.FC = () => {
    // Form State
    const [type, setType] = useState<NotificationType>('News');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState('');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [targetUserIds, setTargetUserIds] = useState('');
    const [loading, setLoading] = useState(false);

    // List State
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(q, (snap) => {
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
            setNotifications(data);
        }, (error) => {
            console.warn("Offline Mode: Unable to fetch notifications", error);
        });
        return () => unsub();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Process User IDs
            const userIds = targetUserIds.split(',').map(id => id.trim()).filter(id => id !== '');
            if (userIds.length === 0) {
                alert("Please enter at least one User ID");
                setLoading(false);
                return;
            }

            const newNotif: Omit<AppNotification, 'id'> = {
                type,
                title,
                description,
                targetUserIds: userIds,
                readBy: [],
                createdAt: new Date().toISOString(),
                ...(image && { image }),
                ...(type === 'Withdraw' && { withdrawAmount: parseFloat(withdrawAmount) })
            };

            try {
                await addDoc(collection(db, 'notifications'), newNotif);
            } catch (dbError) {
                console.warn("Offline Mode: Notification created locally");
                // Optimistic update
                setNotifications(prev => [{ id: 'local_' + Date.now(), ...newNotif } as AppNotification, ...prev]);
            }

            // Reset
            setTitle('');
            setDescription('');
            setImage('');
            setWithdrawAmount('');
            setTargetUserIds('');
            alert("Notification Sent!");
        } catch (error) {
            console.error("Error creating notification:", error);
            alert("Failed to send notification");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("Delete this notification? This cannot be undone.")) {
            // Optimistic update
            const prevNotifs = [...notifications];
            setNotifications(prev => prev.filter(n => n.id !== id));
            
            try {
                await deleteDoc(doc(db, 'notifications', id));
            } catch (e) {
                console.warn("Offline Mode: Notification deleted locally");
                // If we want to be strict, we could revert state here if it was online mode error, 
                // but for offline demo, keeping it deleted in UI is better.
            }
        }
    };

    const filteredNotifs = notifications.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        n.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            {/* --- CREATE FORM --- */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Send size={18} className="text-neon-aqua" /> Create Notification
                </h3>

                <form onSubmit={handleCreate} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Type Selector */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase">Notification Type</label>
                            <select 
                                value={type} 
                                onChange={(e) => setType(e.target.value as NotificationType)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-neon-purple outline-none"
                            >
                                <option value="News">News / Info</option>
                                <option value="Event">Event</option>
                                <option value="Warning">Warning</option>
                                <option value="Congratulations">Congratulations</option>
                                <option value="Withdraw">Withdraw Success</option>
                            </select>
                        </div>

                        {/* Target Users */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase">Target User IDs (Comma separated)</label>
                            <input 
                                type="text" 
                                value={targetUserIds} 
                                onChange={(e) => setTargetUserIds(e.target.value)}
                                placeholder="u1, u2, u3..." 
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-neon-purple outline-none font-mono"
                            />
                        </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase">Title</label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Notification Title" 
                            className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-neon-purple outline-none"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                        <textarea 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Detailed message..." 
                            className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-neon-purple outline-none min-h-[100px]"
                            required
                        />
                    </div>

                    {/* Dynamic Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(type === 'News' || type === 'Event' || type === 'Congratulations') && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase">Image URL (Optional)</label>
                                <input 
                                    type="text" 
                                    value={image} 
                                    onChange={(e) => setImage(e.target.value)}
                                    placeholder="https://..." 
                                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white focus:border-neon-purple outline-none"
                                />
                            </div>
                        )}

                        {type === 'Withdraw' && (
                             <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase">Withdraw Amount</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                                    <input 
                                        type="number" 
                                        value={withdrawAmount} 
                                        onChange={(e) => setWithdrawAmount(e.target.value)}
                                        placeholder="0.00" 
                                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 pl-8 text-sm text-white focus:border-neon-purple outline-none"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-neon-purple hover:bg-neon-grape text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Sending...' : 'Send Notification'}
                    </button>
                </form>
            </div>

            {/* --- LIST VIEW --- */}
            <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        <Bell size={18} /> Sent History
                    </h3>
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text" 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search..."
                            className="bg-black/40 border border-white/10 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white outline-none focus:border-neon-aqua"
                        />
                    </div>
                </div>

                <div className="bg-black/20 border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-500 uppercase bg-white/5">
                            <tr>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Target Users</th>
                                <th className="px-4 py-3">Read By</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredNotifs.map(n => (
                                <tr key={n.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                                    <td className="px-4 py-3">
                                        <span className={`text-[10px] px-2 py-0.5 rounded border ${
                                            n.type === 'Warning' ? 'border-red-500 text-red-500' :
                                            n.type === 'Withdraw' ? 'border-green-500 text-green-500' :
                                            'border-white/20 text-gray-400'
                                        }`}>
                                            {n.type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-bold text-white">{n.title}</td>
                                    <td className="px-4 py-3 text-gray-400 font-mono text-xs max-w-[150px] truncate">
                                        {n.targetUserIds.join(', ')}
                                    </td>
                                    <td className="px-4 py-3 text-gray-400 text-xs">
                                        {n.readBy.length} / {n.targetUserIds.length}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button 
                                            onClick={() => handleDelete(n.id)}
                                            className="text-gray-500 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};