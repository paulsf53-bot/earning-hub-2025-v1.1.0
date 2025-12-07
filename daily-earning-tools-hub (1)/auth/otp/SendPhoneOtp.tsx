import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Smartphone, ArrowRight, Loader2 } from 'lucide-react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '../../firebase';

interface SendPhoneOtpProps {
    onOtpSent: (verificationId: ConfirmationResult, phone: string) => void;
}

declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
  }
}

export const SendPhoneOtp: React.FC<SendPhoneOtpProps> = ({ onOtpSent }) => {
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': (response: any) => {
                    // reCAPTCHA solved
                },
                'expired-callback': () => {
                    // Response expired
                }
            });
        }
    }, []);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;

        if (formattedPhone.length < 10) {
            setError('Please enter a valid phone number with country code.');
            setLoading(false);
            return;
        }

        try {
            const appVerifier = window.recaptchaVerifier;
            const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
            onOtpSent(confirmationResult, formattedPhone);
        } catch (err: any) {
            console.error("SMS Error:", err);
            if (err.code === 'auth/invalid-phone-number') {
                setError('Invalid phone number format.');
            } else if (err.code === 'auth/too-many-requests') {
                setError('Too many requests. Try again later.');
            } else {
                setError('Failed to send SMS. Check format (e.g., +1234567890)');
            }
            // Reset recaptcha
            if (window.recaptchaVerifier) {
                window.recaptchaVerifier.clear();
                // Re-init happens on next effect or manual handling, 
                // simpler to just reload page or handle re-init logic, 
                // but for now we let user retry.
            }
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
                <div className="w-16 h-16 bg-neon-aqua/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-neon-aqua/50">
                    <Smartphone size={32} className="text-neon-aqua" />
                </div>
                <h3 className="text-xl font-bold">Phone Verification</h3>
                <p className="text-gray-400 text-sm mt-2">We will send a 6-digit code to your phone.</p>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">Phone Number</label>
                    <div className="relative group">
                        <Smartphone className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-neon-aqua transition-colors" size={20} />
                        <input 
                            type="tel" 
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+1 234 567 8900" 
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-neon-aqua transition-all"
                            required
                        />
                    </div>
                    <p className="text-[10px] text-gray-500 ml-1">Include country code (e.g., +1 for US, +91 for India)</p>
                </div>

                {error && (
                    <p className="text-red-400 text-xs bg-red-500/10 p-2 rounded border border-red-500/20 text-center">
                        {error}
                    </p>
                )}

                <div id="recaptcha-container"></div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-neon-aqua text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <>Send Code <ArrowRight size={18} /></>}
                </button>
            </form>
        </motion.div>
    );
};