import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Play, TrendingUp, Users, CheckCircle } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';
import { CountUp } from '../components/CountUp';
import { useAuth } from '../context/AuthContext';

const data = [
  { name: 'Mon', uv: 2000 },
  { name: 'Tue', uv: 3000 },
  { name: 'Wed', uv: 2000 },
  { name: 'Thu', uv: 2780 },
  { name: 'Fri', uv: 1890 },
  { name: 'Sat', uv: 2390 },
  { name: 'Sun', uv: 3490 },
];

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleAction = (path: string) => {
    if (!isAuthenticated) {
        navigate('/profile');
    } else {
        navigate(path);
    }
  };

  return (
    <div className="pb-24 pt-20 px-4 max-w-4xl mx-auto space-y-8">
      {/* Hero Section */}
      <section className="relative text-center py-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10"
        >
          <h2 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon-aqua via-white to-neon-purple">
              Maximize Your
            </span>
            <br />
            Digital Potential
          </h2>
          <p className="text-gray-400 mb-8 max-w-lg mx-auto">
            Access elite tools, complete daily tasks, and climb the leaderboard in the ultimate earning ecosystem.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAction('/tools')}
              className="px-8 py-3 bg-gradient-to-r from-neon-grape to-neon-purple rounded-xl font-bold text-white shadow-neon-purple flex items-center gap-2"
            >
              <Play size={18} fill="currentColor" /> Start Tools
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAction('/tasks')}
              className="px-8 py-3 bg-white/5 border border-white/10 backdrop-blur-md rounded-xl font-bold text-white hover:bg-white/10 transition-colors"
            >
              Daily Tasks
            </motion.button>
          </div>
        </motion.div>

        {/* 3D Floating Element Placeholder */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-30 pointer-events-none">
          <motion.div 
            animate={{ 
                rotate: [0, 5, -5, 0],
                y: [0, -20, 0]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="w-64 h-64 mx-auto bg-gradient-to-br from-neon-aqua/20 to-neon-purple/20 rounded-full blur-3xl"
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
            { label: 'Users Online', val: 1204, icon: Users, color: 'text-neon-aqua', live: true },
            { label: 'Tools Used', val: 842, icon: TrendingUp, color: 'text-neon-purple', live: false },
            { label: 'Tasks Done', val: 5200, icon: CheckCircle, color: 'text-green-400', live: true, suffix: '+' },
        ].map((stat, i) => (
            <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-glass-white border border-glass-border p-4 rounded-2xl flex items-center justify-between"
            >
                <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    <h3 className="text-2xl font-bold mt-1">
                        <CountUp end={stat.val} duration={2000 + (i * 500)} live={stat.live} suffix={stat.suffix} />
                    </h3>
                </div>
                <stat.icon className={`${stat.color} opacity-80`} size={24} />
            </motion.div>
        ))}
      </section>

      {/* Activity Chart */}
      <section className="bg-glass-white border border-glass-border p-6 rounded-3xl relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg">Your Activity</h3>
            <select className="bg-black/20 border border-white/10 rounded-lg text-xs px-2 py-1 outline-none">
                <option>This Week</option>
                <option>Last Week</option>
            </select>
        </div>
        <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0a0f24', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="uv" 
                        stroke="#00FFF6" 
                        strokeWidth={3} 
                        dot={{fill: '#0a0f24', strokeWidth: 2, r: 4}} 
                        animationDuration={3000}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
      </section>

      {/* Quick Action */}
      <motion.div 
        onClick={() => handleAction('/spin')}
        whileHover={{ scale: 1.02 }}
        className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-6 rounded-2xl flex items-center justify-between cursor-pointer group"
      >
        <div>
            <h3 className="text-xl font-bold text-yellow-400">Spin & Win</h3>
            <p className="text-sm text-yellow-100/70">Daily free spin available!</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center group-hover:rotate-180 transition-transform duration-700">
            <TrendingUp className="text-black" />
        </div>
      </motion.div>
    </div>
  );
};