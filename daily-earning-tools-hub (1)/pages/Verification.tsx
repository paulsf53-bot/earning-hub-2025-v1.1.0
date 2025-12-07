import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Smartphone, ShieldCheck, ChevronLeft } from 'lucide-react';
import { SendEmailOtp } from '../auth/otp/SendEmailOtp';
import { VerifyEmailOtp } from '../auth/otp/VerifyEmailOtp';
import { SendPhoneOtp } from '../auth/otp/SendPhoneOtp';
import { VerifyPhoneOtp } from '../auth/otp/VerifyPhoneOtp';
import { ConfirmationResult } from 'firebase/auth';
import confetti from 'canvas-confetti';

type VerificationMethod = 'email' | 'phone';
type Step = 'select' | 'send' | 'verify' | 'success';

export const Verification: React.FC = () => {
    const navigate = useNavigate();
    const [method, setMethod] = useState<VerificationMethod>('email');
    const [step, setStep] = useState<Step>('select');
    
    // State for data passing
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [confirmResult, setConfirmResult] = useState<ConfirmationResult | null>(null);

    const handleMethodSelect = (m: VerificationMethod) => {
        setMethod(m);
        setStep('send');
    };

    const handleEmailSent = (emailAddr: string) => {
        setEmail(emailAddr);
        setStep('verify');
    };

    const handlePhoneSent = (result: ConfirmationResult, phoneNum: string) => {
        setConfirmResult(result);
        setPhone(phoneNum);
        setStep('verify');
    };

    const handleSuccess = () => {
        setStep('success');
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#00FFF6', '#A020F0']
        });
        
        setTimeout(() => {
            navigate('/profile');
        }, 3000);
    };

    const renderContent = () => {
        if (step === 'success') {
            return (
                <div className="text-center py-10 animate-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_#22c55e]">
                        <ShieldCheck size={48} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Verified!</h2>
                    <p className="text-gray-400">Your account is now fully secured.</p>
                    <p className="text-xs text-gray-500 mt-4">Redirecting...</p>
                </div>
            );
        }

        if (step === 'select') {
            return (
                <div className="space-y-6">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold">Account Verification</h2>
                        <p className="text-gray-400">Choose a method to secure your account</p>
                    </div>

                    <button 
                        onClick={() => handleMethodSelect('email')}
                        className="w-full bg-white/5 border border-white/10 hover:border-neon-purple p-4 rounded-xl flex items-center gap-4 transition-all group"
                    >
                        <div className="w-12 h-12 rounded-full bg-neon-purple/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Mail size={24} className="text-neon-purple" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold">Email Verification</h3>
                            <p className="text-xs text-gray-400">Send code to your inbox</p>
                        </div>
                    </button>

                    <button 
                        onClick={() => handleMethodSelect('phone')}
                        className="w-full bg-white/5 border border-white/10 hover:border-neon-aqua p-4 rounded-xl flex items-center gap-4 transition-all group"
                    >
                        <div className="w-12 h-12 rounded-full bg-neon-aqua/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Smartphone size={24} className="text-neon-aqua" />
                        </div>
                        <div className="text-left">
                            <h3 className="font-bold">Phone Verification</h3>
                            <p className="text-xs text-gray-400">Send SMS code to device</p>
                        </div>
                    </button>
                </div>
            );
        }

        if (step === 'send') {
            return method === 'email' ? (
                <SendEmailOtp onOtpSent={handleEmailSent} />
            ) : (
                <SendPhoneOtp onOtpSent={handlePhoneSent} />
            );
        }

        if (step === 'verify') {
            return method === 'email' ? (
                <VerifyEmailOtp 
                    email={email} 
                    onSuccess={handleSuccess} 
                    onResend={() => setStep('send')} 
                />
            ) : (
                <VerifyPhoneOtp 
                    phone={phone} 
                    confirmationResult={confirmResult!} 
                    onSuccess={handleSuccess} 
                    onResend={() => setStep('send')} 
                />
            );
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-24 relative overflow-hidden">
             {/* Background Effects */}
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-blue/40 blur-[120px] rounded-full" />
            </div>

            <motion.div 
                key={step}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md bg-glass-white backdrop-blur-xl border border-glass-border p-8 rounded-3xl relative z-10 shadow-2xl"
            >
                {step !== 'select' && step !== 'success' && (
                    <button 
                        onClick={() => setStep(step === 'verify' ? 'send' : 'select')}
                        className="absolute top-6 left-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                )}
                
                {renderContent()}

            </motion.div>
        </div>
    );
};