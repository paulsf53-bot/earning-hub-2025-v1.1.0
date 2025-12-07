import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, Loader2 } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

interface SendEmailOtpProps {
    onOtpSent: (email: string) => void;
}

export const SendEmailOtp: React.FC<SendEmailOtpProps> = ({ onOtpSent }) => {
    const { user } = useAuth();
    const [email, setEmail] = useState(user?.email || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!email.includes('@')) {
            setError('Please enter a valid email address.');
            setLoading(false);
            return;
        }

        const otp = generateOtp();
        const expiresAt = Date.now() + 120000; // 2 minutes from now

        try {
            // Save OTP to Firestore
            // Collection: otps, Document ID: email
            await setDoc(doc(db, 'otps', email), {
                otp,
                email,
                expiresAt,
                createdAt: new Date().toISOString()
            });

            // SIMULATION: In a real app, a Cloud Function would send this.
            // For demo, we alert/console it.
            console.log(`%c [SIMULATION] OTP for ${email}: ${otp} `, 'background: #00FFF6; color: black; font-weight: bold; padding: 4px;');
            alert(`DEMO: Your OTP code is ${otp}`);

            onOtpSent(email);
        } catch (err) {
            console.error("Error sending OTP:", err);
            setError("Failed to send verification code. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
        >
            <div className="text-center">
                <div className="w-16 h-16 bg-neon-purple/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-neon-purple/50">
                    <Mail size={32} className="text-neon-purple" />
                </div>
                <h3 className="text-xl font-bold">Email Verification</h3>
                <p className="text-gray-400 text-sm mt-2">We will send a 6-digit code to your email.</p>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email Address</label>
                    <div className="relative group">
                        <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-neon-purple transition-colors" size={20} />
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com" 
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-neon-purple transition-all"
                            required
                        />
                    </div>
                </div>

                {error && (
                    <p className="text-red-400 text-xs bg-red-500/10 p-2 rounded border border-red-500/20 text-center">
                        {error}
                    </p>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-neon-purple text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-neon-grape transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <>Send Code <ArrowRight size={18} /></>}
                </button>
            </form>
        </motion.div>
    );
};