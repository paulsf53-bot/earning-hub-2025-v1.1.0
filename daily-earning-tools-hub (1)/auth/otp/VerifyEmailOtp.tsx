import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

interface VerifyEmailOtpProps {
    email: string;
    onSuccess: () => void;
    onResend: () => void;
}

export const VerifyEmailOtp: React.FC<VerifyEmailOtpProps> = ({ email, onSuccess, onResend }) => {
    const { user } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [timeLeft, setTimeLeft] = useState(30);
    const [attempts, setAttempts] = useState(0);

    // Timer for Resend
    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft]);

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return;

        const newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);

        // Auto focus next
        if (element.nextSibling && element.value) {
            (element.nextSibling as HTMLInputElement).focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
             const prev = e.currentTarget.previousSibling as HTMLInputElement;
             if (prev) prev.focus();
        }
    };

    const handleVerify = async () => {
        const code = otp.join('');
        if (code.length !== 6) return;

        setLoading(true);
        setError('');

        if (attempts >= 5) {
            setError('Too many failed attempts. Please request a new code.');
            setLoading(false);
            return;
        }

        try {
            const otpRef = doc(db, 'otps', email);
            const otpSnap = await getDoc(otpRef);

            if (!otpSnap.exists()) {
                setError('Invalid or expired code.');
                setLoading(false);
                return;
            }

            const data = otpSnap.data();
            
            // Check Expiration
            if (Date.now() > data.expiresAt) {
                setError('Code expired. Please request a new one.');
                setLoading(false);
                return;
            }

            // Check Code
            if (data.otp === code) {
                // Success!
                // 1. Update User
                if (user?.id) {
                    await updateDoc(doc(db, 'users', user.id), {
                        emailVerified: true,
                        email: email, // ensure email matches verified one
                        verifiedAt: new Date().toISOString()
                    });
                }
                
                // 2. Delete OTP doc
                await deleteDoc(otpRef);

                onSuccess();
            } else {
                setAttempts(prev => prev + 1);
                setError(`Incorrect code. (${5 - attempts - 1} attempts left)`);
            }

        } catch (err) {
            console.error(err);
            setError('Verification failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6 text-center"
        >
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 border border-green-500/50">
                    <CheckCircle size={32} className="text-green-500" />
                </div>
                <h3 className="text-xl font-bold">Verify Email</h3>
                <p className="text-gray-400 text-sm mt-2">Enter the 6-digit code sent to <br/><span className="text-white font-mono">{email}</span></p>
            </div>

            <div className="flex justify-center gap-2">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={e => handleChange(e.target, index)}
                        onKeyDown={e => handleKeyDown(e, index)}
                        onFocus={e => e.target.select()}
                        className="w-10 h-12 md:w-12 md:h-14 bg-black/40 border border-white/20 rounded-lg text-center text-xl font-bold text-white focus:border-neon-purple focus:shadow-[0_0_10px_#A020F0] outline-none transition-all"
                    />
                ))}
            </div>

            {error && (
                <div className="flex items-center justify-center gap-2 text-red-400 text-xs bg-red-500/10 p-2 rounded">
                    <AlertCircle size={14} /> {error}
                </div>
            )}

            <button
                onClick={handleVerify}
                disabled={loading || otp.join('').length !== 6}
                className="w-full bg-gradient-to-r from-neon-purple to-neon-grape text-white py-3 rounded-xl font-bold hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100"
            >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : 'Verify & Continue'}
            </button>

            <div className="text-sm text-gray-400">
                {timeLeft > 0 ? (
                    <p>Resend code in <span className="text-neon-aqua font-mono">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span></p>
                ) : (
                    <button 
                        onClick={() => {
                            setTimeLeft(30);
                            setOtp(['','','','','','']);
                            setError('');
                            onResend();
                        }}
                        className="flex items-center gap-1 mx-auto text-white hover:text-neon-aqua transition-colors"
                    >
                        <RefreshCw size={14} /> Resend OTP
                    </button>
                )}
            </div>
        </motion.div>
    );
};