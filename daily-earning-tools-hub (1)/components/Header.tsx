import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Coins, Settings2 } from 'lucide-react';
import { CountUp } from './CountUp';
import { useAdmin } from '../context/AdminContext';
import { useAuth } from '../context/AuthContext';
import { NotificationCenter } from './NotificationCenter';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { toggleAdmin } = useAdmin();
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-neon-blue/80 backdrop-blur-md border-b border-white/5 h-16 px-4 flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neon-aqua to-neon-purple flex items-center justify-center animate-pulse-fast">
          <Zap size={18} className="text-white fill-white" />
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
          Hub
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Admin Toggle - Hidden functionality in real apps, visible for demo */}
        <button 
          onClick={toggleAdmin}
          className="p-2 text-gray-500 hover:text-red-400 transition-colors border border-transparent hover:border-red-500/30 rounded-lg"
          title="Admin Panel"
        >
            <Settings2 size={18} />
        </button>

        {isAuthenticated && (
            <div className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full border border-white/10">
            <Coins size={16} className="text-yellow-400" />
            <span className="text-sm font-bold text-yellow-100">
                <CountUp end={user?.coins || 0} duration={1000} separator="," />
            </span>
            </div>
        )}
        
        {/* Notification System */}
        <NotificationCenter />
        
        <button 
          onClick={() => navigate('/profile')}
          className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden border border-white/20 hover:border-neon-aqua transition-colors cursor-pointer"
        >
            <img src={user?.avatar || "https://picsum.photos/seed/user/100/100"} alt="Profile" />
        </button>
      </div>
    </div>
  );
};