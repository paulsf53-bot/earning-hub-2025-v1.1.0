import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Mail, Send, CheckCircle, ChevronLeft } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';

export const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            await sendPasswordResetEmail(auth, email);
            setSent(true);
        } catch (err: any) {
            console.error(err);
            setError('Failed to send reset link. Check if email is correct.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-24 relative overflow-hidden">
             {/* Background Effects */}
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-neon-blue/40 blur-[120px] rounded-full" />
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-glass-white backdrop-blur-xl border border-glass-border p-8 rounded-3xl relative z-10 shadow-2xl"
            >
                <div className="mb-6">
                    <Link to="/login" className="flex items-center gap-1 text-sm text-gray-400 hover:text-white transition-colors">
                        <ChevronLeft size={16} /> Back to Login
                    </Link>
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold mb-2">Reset Password</h2>
                    <p className="text-gray-400 text-sm">Enter your email to receive recovery instructions.</p>
                </div>

                {sent ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center text-center space-y-4 py-4"
                    >
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center text-green-400">
                            <CheckCircle size={32} />
                        </div>
                        <h3 className="text-xl font-bold">Check your inbox!</h3>
                        <p className="text-gray-400 text-sm">We've sent a password reset link to <span className="text-white font-bold">{email}</span>.</p>
                        <button onClick={() => setSent(false)} className="text-neon-aqua hover:underline text-sm">Resend Email</button>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-neon-aqua transition-colors" size={20} />
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com" 
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-neon-aqua transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-neon-aqua text-black border border-neon-aqua/50 py-3 rounded-xl font-bold relative overflow-hidden group hover:bg-white transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Sending...' : <span className="flex items-center justify-center gap-2">Send Link <Send size={18} /></span>}
                        </button>
                    </form>
                )}
            </motion.div>
        </div>
    );
};