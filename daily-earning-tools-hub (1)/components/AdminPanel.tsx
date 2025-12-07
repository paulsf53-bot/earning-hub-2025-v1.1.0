import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Shield, Zap, Lock, Unlock, ListTodo, Users, DollarSign, Mail, CreditCard, CheckCircle, XCircle, Settings, Smartphone, Link as LinkIcon, Bell } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Task, AffiliateOffer } from '../types';
import { NotificationManager } from './admin/NotificationManager';

export const AdminPanel: React.FC = () => {
  const { 
    isAdminOpen, toggleAdmin,
    isAdminLoggedIn, loginAdmin,
    tasks, addTask, deleteTask,
    offers, addOffer, deleteOffer,
    users, updateUser,
    withdrawals, updateWithdrawal,
    config, updateConfig
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'users' | 'tasks' | 'offers' | 'withdraw' | 'notifications' | 'system'>('users');

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data Form States
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskReward, setNewTaskReward] = useState('');
  const [newTaskUrl, setNewTaskUrl] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferPayout, setNewOfferPayout] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(email, password)) {
        setLoginError('');
        setEmail('');
        setPassword('');
    } else {
        setLoginError('Invalid credentials');
    }
  };

  const handleAddTask = () => {
    if (!newTaskTitle || !newTaskReward) return;
    addTask({
      title: newTaskTitle,
      reward: parseInt(newTaskReward),
      url: newTaskUrl || 'https://google.com',
      type: 'visit',
      completed: false,
      duration: 30
    });
    setNewTaskTitle('');
    setNewTaskReward('');
    setNewTaskUrl('');
  };

  const handleAddOffer = () => {
    if (!newOfferTitle || !newOfferPayout) return;
    addOffer({
        title: newOfferTitle,
        payout: newOfferPayout.includes('$') ? newOfferPayout : `$${newOfferPayout}`,
        image: `https://picsum.photos/seed/${Date.now()}/300/200`,
        tags: ['New']
    });
    setNewOfferTitle('');
    setNewOfferPayout('');
  };

  return (
    <AnimatePresence>
      {isAdminOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleAdmin}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[600px] bg-[#0a0f24] border-l border-white/10 z-[70] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-red-900/20 to-transparent">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Shield className="text-red-500" /> Admin Control
                </h2>
                <p className="text-xs text-gray-400">System Management Console</p>
              </div>
              <button onClick={toggleAdmin} className="p-2 hover:bg-white/10 rounded-full">
                <X size={20} />
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col custom-scrollbar">
              
              {!isAdminLoggedIn ? (
                  // --- LOGIN VIEW ---
                  <div className="flex-1 flex flex-col justify-center animate-in fade-in zoom-in duration-300">
                      <form onSubmit={handleLogin} className="space-y-4 px-8">
                          <div className="text-center mb-6">
                              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-3 border border-red-500/30">
                                  <Lock className="text-red-500" size={32} />
                              </div>
                              <h3 className="text-lg font-bold">Secure Access</h3>
                              <p className="text-xs text-gray-500">Authorized personnel only</p>
                          </div>
                          
                          {loginError && (
                              <p className="text-red-500 text-xs text-center font-bold bg-red-500/10 py-2 rounded-lg border border-red-500/20">
                                  {loginError}
                              </p>
                          )}

                          <div className="space-y-2">
                               <div className="relative">
                                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                   <input 
                                       type="email" 
                                       placeholder="admin@hub.io"
                                       value={email}
                                       onChange={e => setEmail(e.target.value)}
                                       className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-red-500 transition-colors placeholder:text-gray-600"
                                   />
                               </div>
                               <div className="relative">
                                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                   <input 
                                       type="password" 
                                       placeholder="admin123"
                                       value={password}
                                       onChange={e => setPassword(e.target.value)}
                                       className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-red-500 transition-colors placeholder:text-gray-600"
                                   />
                               </div>
                          </div>

                          <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-red-900/20">
                              Authenticate
                          </button>
                      </form>
                  </div>
              ) : (
                  // --- DASHBOARD VIEW ---
                  <>
                    {/* Tabs */}
                    <div className="flex p-1 gap-1 border-b border-white/10 mb-4 overflow-x-auto shrink-0">
                      {[
                        { id: 'users', icon: Users, label: 'Users' },
                        { id: 'tasks', icon: ListTodo, label: 'Tasks' },
                        { id: 'withdraw', icon: CreditCard, label: 'Withdraw' },
                        { id: 'notifications', icon: Bell, label: 'Notifs' },
                        { id: 'system', icon: Settings, label: 'System' }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`flex-1 min-w-[80px] py-2 flex flex-col md:flex-row items-center justify-center gap-2 text-xs font-bold rounded-lg transition-colors ${activeTab === tab.id ? 'bg-white/10 text-white' : 'text-gray-500 hover:bg-white/5'}`}
                        >
                          <tab.icon size={14} /> {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-4">
                      {/* --- USERS TAB --- */}
                      {activeTab === 'users' && (
                        <div className="space-y-4">
                          <h3 className="text-xs font-bold text-gray-400 uppercase">User Database ({users.length})</h3>
                          {users.map(user => (
                            <div key={user.id} className={`p-4 rounded-xl border ${user.isBlocked ? 'bg-red-900/10 border-red-500/30' : 'bg-white/5 border-white/10'}`}>
                              <div className="flex items-center gap-3 mb-3">
                                <img src={user.avatar} className="w-10 h-10 rounded-full" alt="User" />
                                <div>
                                  <div className="flex items-center gap-1">
                                    <h4 className="font-bold text-sm">{user.name}</h4>
                                    {user.isVerified && <Shield size={12} className="text-neon-aqua" fill="currentColor" />}
                                    <span className="text-[10px] bg-black/40 px-1 rounded text-gray-400 font-mono select-all">ID: {user.id}</span>
                                  </div>
                                  <span className={`text-[10px] uppercase font-bold ${user.isBlocked ? 'text-red-500' : 'text-green-500'}`}>
                                    {user.isBlocked ? 'Blocked' : 'Active'} • Coins: {user.coins}
                                  </span>
                                  {user.lastIp && <p className="text-[10px] text-gray-500 font-mono">IP: {user.lastIp}</p>}
                                </div>
                              </div>

                              <div className="grid grid-cols-4 gap-2">
                                 <button 
                                     onClick={() => updateUser(user.id, { isBlocked: !user.isBlocked })}
                                     className={`p-2 rounded-lg border flex items-center justify-center col-span-2 ${user.isBlocked ? 'bg-green-500/20 border-green-500 text-green-500' : 'bg-red-500/20 border-red-500 text-red-500'}`}
                                 >
                                     {user.isBlocked ? <><Unlock size={16} className="mr-2"/> Unblock</> : <><Lock size={16} className="mr-2"/> Ban User</>}
                                 </button>
                                 <button 
                                     onClick={() => updateUser(user.id, { coins: user.coins + 100 })}
                                     className="p-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs"
                                 >
                                    +100
                                 </button>
                                 <button 
                                     onClick={() => updateUser(user.id, { coins: Math.max(0, user.coins - 100) })}
                                     className="p-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs"
                                 >
                                    -100
                                 </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* --- TASKS TAB --- */}
                      {activeTab === 'tasks' && (
                        <div className="space-y-6">
                          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                            <h3 className="text-sm font-bold mb-3">Add New Task</h3>
                            <div className="space-y-2">
                                <input 
                                    type="text" 
                                    placeholder="Task Title (e.g. Visit Google)"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm outline-none focus:border-neon-aqua"
                                />
                                <div className="flex gap-2">
                                    <input 
                                        type="number" 
                                        placeholder="Reward"
                                        value={newTaskReward}
                                        onChange={(e) => setNewTaskReward(e.target.value)}
                                        className="w-24 bg-black/40 border border-white/10 rounded-lg p-2 text-sm outline-none focus:border-neon-aqua"
                                    />
                                     <div className="relative flex-1">
                                         <LinkIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                                         <input 
                                            type="text" 
                                            placeholder="https://..."
                                            value={newTaskUrl}
                                            onChange={(e) => setNewTaskUrl(e.target.value)}
                                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-8 pr-2 text-sm outline-none focus:border-neon-aqua"
                                        />
                                     </div>
                                </div>
                                <button 
                                    onClick={handleAddTask}
                                    className="w-full bg-neon-aqua text-black font-bold py-2 rounded-lg text-sm hover:bg-white transition-colors"
                                >
                                    <Plus size={16} className="inline mr-1" /> Create Task
                                </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-xs font-bold text-gray-500 uppercase">Active Tasks</h3>
                            {tasks.map(task => (
                                <div key={task.id} className="flex justify-between items-center bg-white/5 p-3 rounded-lg border border-white/10">
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-bold text-white truncate">{task.title}</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-yellow-400">+{task.reward} Coins</span>
                                            <span className="text-[10px] text-gray-500 truncate max-w-[150px]">{task.url}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => deleteTask(task.id)} className="text-gray-500 hover:text-red-500 flex-shrink-0 ml-2">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* --- WITHDRAW TAB --- */}
                      {activeTab === 'withdraw' && (
                          <div className="space-y-4">
                              <h3 className="text-xs font-bold text-gray-400 uppercase">Pending Requests</h3>
                              {withdrawals.filter(w => w.status === 'Pending').length === 0 && (
                                  <div className="text-center text-gray-500 py-8">No pending requests.</div>
                              )}
                              {withdrawals.map(req => (
                                  <div key={req.id} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
                                      <div className="flex justify-between items-start">
                                          <div>
                                              <h4 className="font-bold text-sm">{req.userName || 'Unknown User'}</h4>
                                              <p className="text-xs text-gray-400 font-mono">{req.accountDetails}</p>
                                              <p className="text-xs text-gray-500">{new Date(req.date).toLocaleString()}</p>
                                          </div>
                                          <div className="text-right">
                                              <div className="font-bold text-neon-aqua">{req.convertedAmount}</div>
                                              <div className="text-[10px] text-gray-500">{req.amount} Coins</div>
                                              <span className={`text-[10px] px-2 py-0.5 rounded ${req.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-500' : req.status === 'Approved' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                                  {req.status}
                                              </span>
                                          </div>
                                      </div>
                                      
                                      {req.status === 'Pending' && (
                                          <div className="flex gap-2 pt-2 border-t border-white/5">
                                              <button 
                                                  onClick={() => updateWithdrawal(req.id, 'Approved')}
                                                  className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                                              >
                                                  <CheckCircle size={14} /> Approve
                                              </button>
                                              <button 
                                                  onClick={() => updateWithdrawal(req.id, 'Rejected')}
                                                  className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                                              >
                                                  <XCircle size={14} /> Reject
                                              </button>
                                          </div>
                                      )}
                                  </div>
                              ))}
                          </div>
                      )}

                      {/* --- NOTIFICATIONS TAB --- */}
                      {activeTab === 'notifications' && (
                          <NotificationManager />
                      )}

                      {/* --- SYSTEM TAB --- */}
                      {activeTab === 'system' && (
                          <div className="space-y-6">
                              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                                  <h3 className="font-bold mb-4 flex items-center gap-2"><Smartphone size={16} /> App Control</h3>
                                  
                                  <div className="flex items-center justify-between mb-4">
                                      <div>
                                          <p className="font-bold text-sm">Maintenance Mode</p>
                                          <p className="text-xs text-gray-400">Lock app for all users</p>
                                      </div>
                                      <button 
                                          onClick={() => updateConfig({ maintenanceMode: !config.maintenanceMode })}
                                          className={`w-12 h-6 rounded-full p-1 transition-colors ${config.maintenanceMode ? 'bg-red-500' : 'bg-gray-700'}`}
                                      >
                                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${config.maintenanceMode ? 'translate-x-6' : 'translate-x-0'}`} />
                                      </button>
                                  </div>

                                  <div className="space-y-3">
                                      <div className="space-y-1">
                                          <label className="text-xs text-gray-400 uppercase font-bold">Minimum Withdraw (Coins)</label>
                                          <input 
                                              type="number" 
                                              value={config.minWithdraw}
                                              onChange={(e) => updateConfig({ minWithdraw: parseInt(e.target.value) })}
                                              className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white"
                                          />
                                      </div>
                                      <div className="space-y-1">
                                          <label className="text-xs text-gray-400 uppercase font-bold">Daily Spin Limit</label>
                                          <input 
                                              type="number" 
                                              value={config.dailySpinLimit}
                                              onChange={(e) => updateConfig({ dailySpinLimit: parseInt(e.target.value) })}
                                              className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white"
                                          />
                                      </div>
                                       <div className="space-y-1">
                                          <label className="text-xs text-gray-400 uppercase font-bold">Banner Message</label>
                                          <input 
                                              type="text" 
                                              value={config.bannerMessage}
                                              onChange={(e) => updateConfig({ bannerMessage: e.target.value })}
                                              className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-sm text-white"
                                          />
                                      </div>
                                  </div>
                              </div>

                              <div className="text-center text-xs text-gray-600">
                                  App Version: {config.version}
                              </div>
                          </div>
                      )}

                    </div>
                  </>
              )}

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};