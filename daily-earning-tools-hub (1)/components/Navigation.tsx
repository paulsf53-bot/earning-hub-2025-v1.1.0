import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Grid, CheckSquare, Trophy, Gift, Disc } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tools', label: 'Tools', icon: Grid },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/spin', label: 'Spin', icon: Disc },
  { path: '/leaderboard', label: 'Ranks', icon: Trophy },
  { path: '/offers', label: 'Offers', icon: Gift },
];

export const Navigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 pt-2">
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-neon-blue to-transparent pointer-events-none" />
      
      <div className="relative bg-glass-white backdrop-blur-xl border border-glass-border rounded-2xl shadow-lg flex justify-around items-center h-16 md:max-w-2xl md:mx-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center justify-center w-14 h-full group"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-glow"
                  className="absolute inset-0 bg-neon-aqua/10 rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              
              <motion.div
                animate={{ 
                  scale: isActive ? 1.1 : 1,
                  y: isActive ? -4 : 0
                }}
                className={`relative z-10 p-1 ${isActive ? 'text-neon-aqua drop-shadow-[0_0_8px_rgba(0,255,246,0.6)]' : 'text-gray-400 group-hover:text-white'}`}
              >
                <item.icon size={20} />
              </motion.div>
              
              <span className={`text-[10px] font-medium mt-1 transition-colors ${isActive ? 'text-neon-aqua' : 'text-gray-500'}`}>
                {item.label}
              </span>
              
              {isActive && (
                <motion.div
                  layoutId="active-dot"
                  className="absolute bottom-1 w-1 h-1 bg-neon-aqua rounded-full shadow-neon-aqua"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};