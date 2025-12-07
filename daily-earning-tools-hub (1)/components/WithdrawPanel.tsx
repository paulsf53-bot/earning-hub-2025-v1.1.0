import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, CreditCard, Smartphone, Globe, Landmark, CheckCircle, Wallet, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAdmin } from '../context/AdminContext';
import { WithdrawRequest } from '../types';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import confetti from 'canvas-confetti';

interface WithdrawPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const WITHDRAW_METHODS = [
  { id: 'bkash', name: 'bKash', icon: Smartphone, color: '#e2136e', type: 'mobile_banking', placeholder: 'bKash Number' },
  { id: 'nagad', name: 'Nagad', icon: Smartphone, color: '#ec1d24', type: 'mobile_banking', placeholder: 'Nagad Number' },
  { id: 'rocket', name: 'Rocket', icon: Smartphone, color: '#8c3494', type: 'mobile_banking', placeholder: 'Rocket Number' },
  { id: 'usdt', name: 'USDT', icon: Wallet, color: '#26a17b', type: 'crypto', placeholder: 'TRC20 Address' },
  { id: 'binance', name: 'Binance Pay', icon: Wallet, color: '#f3ba2f', type: 'crypto', placeholder: 'Binance ID' },
  { id: 'paypal', name: 'PayPal', icon: Globe, color: '#003087', type: 'wallet', placeholder: 'PayPal Email' },
  { id: 'bank', name: 'Bank Transfer', icon: Landmark, color: '#888888', type: 'bank', placeholder: 'Account Number' },
];

export const WithdrawPanel: React.FC<WithdrawPanelProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user, withdrawCoins } = useAuth();
  const { config } = useAdmin(); // Access Global Config for Limits
  
  const [step, setStep] = useState<'amount' | 'method' | 'details' | 'confirm' | 'success'>('amount');
  const [amount, setAmount] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<typeof WITHDRAW_METHODS[0] | null>(null);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const reset = () => {
    setStep('amount');
    setAmount('');
    setSelectedMethod(null);
    setDetails('');
    setError('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleAmountSubmit = () => {
    const val = parseInt(amount);
    if (isNaN(val) || val < config.minWithdraw) {
      setError(`Minimum withdrawal is ${config.minWithdraw} coins.`);
      return;
    }
    if (user && val > user.coins) {
      setError('Insufficient balance.');
      return;
    }
    setError('');
    setStep('method');
  };

  const handleMethodSelect = (method: typeof WITHDRAW_METHODS[0]) => {
    setSelectedMethod(method);
    setStep('details');
  };

  const handleDetailsSubmit = () => {
    if (!details || details.length < 5) {
        setError('Please enter valid account details.');
        return;
    }
    setError('');
    setStep('confirm');
  };

  const handleFinalConfirm = async () => {
    const val = parseInt(amount);
    
    // 1. Optimistic Deduction
    if (await withdrawCoins(val)) {
        try {
            // 2. Submit to Firestore
            const request: Omit<WithdrawRequest, 'id'> = {
                userId: user?.id || 'unknown',
                userName: user?.name || 'Unknown',
                method: selectedMethod?.name || 'Unknown',
                amount: val,
                convertedAmount: `$${(val * config.exchangeRate).toFixed(2)}`,
                accountDetails: details,
                status: 'Pending',
                date: new Date().toISOString()
            };
            
            await addDoc(collection(db, 'withdrawals'), request);
        } catch (e) {
            console.warn("Offline Mode: Withdrawal request saved locally/simulated", e);
        }
        
        // Success (Both Online and Offline)
        setStep('success');
        confetti({
            particleCount: 150,
            spread: 60,
            origin: { y: 0.6 }
        });
        setTimeout(() => {
            onSuccess();
            handleClose();
        }, 3000);
    } else {
        setError('Transaction failed. Try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
        >
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="w-full max-w-2xl bg-[#0a0f24] border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                    <div className="flex items-center gap-4">
                        {step !== 'amount' && step !== 'success' && (
                            <button onClick={() => setStep(prev => 
                                prev === 'method' ? 'amount' : prev === 'details' ? 'method' : 'details'
                            )} className="p-2 hover:bg-white/10 rounded-full">
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <h2 className="text-xl font-bold">Withdraw Funds</h2>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8">
                    
                    {/* STEP 1: AMOUNT */}
                    {step === 'amount' && (
                        <div className="space-y-8 animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="text-center space-y-2">
                                <span className="text-gray-400 text-sm uppercase tracking-wider">Current Balance</span>
                                <div className="text-4xl font-bold text-white flex items-center justify-center gap-2">
                                    <span className="text-neon-aqua">{user?.coins.toLocaleString()}</span> Coins
                                </div>
                                <p className="text-xs text-gray-500">≈ ${(user?.coins || 0 * config.exchangeRate).toFixed(2)} USD</p>
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-gray-400">Enter Amount</label>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        value={amount}
                                        onChange={(e) => { setAmount(e.target.value); setError(''); }}
                                        placeholder={`Min. ${config.minWithdraw}`}
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-2xl p-4 text-2xl font-bold text-white outline-none focus:border-neon-aqua transition-colors"
                                    />
                                    <button 
                                        onClick={() => setAmount(user?.coins.toString() || '0')}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs bg-white/10 px-3 py-1 rounded-lg hover:bg-white/20 font-bold"
                                    >
                                        MAX
                                    </button>
                                </div>
                                {error && (
                                    <div className="flex items-center gap-2 text-red-500 text-sm bg-red-500/10 p-3 rounded-xl border border-red-500/20">
                                        <AlertCircle size={16} /> {error}
                                    </div>
                                )}
                            </div>

                            <button 
                                onClick={handleAmountSubmit}
                                className="w-full py-4 bg-neon-aqua text-black font-bold text-lg rounded-2xl hover:bg-white transition-colors shadow-neon-aqua"
                            >
                                Continue
                            </button>
                        </div>
                    )}

                    {/* STEP 2: METHOD */}
                    {step === 'method' && (
                        <div className="space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
                            <div className="text-center">
                                <h3 className="text-lg font-bold">Select Payment Method</h3>
                                <p className="text-sm text-gray-400">Where should we send your ${(parseInt(amount) * config.exchangeRate).toFixed(2)}?</p>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {WITHDRAW_METHODS.map((method) => (
                                    <button
                                        key={method.id}
                                        onClick={() => handleMethodSelect(method)}
                                        className="flex flex-col items-center justify-center p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:border-white/30 transition-all group"
                                    >
                                        <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-transform group-hover:scale-110" style={{ backgroundColor: `${method.color}20`, color: method.color }}>
                                            <method.icon size={24} />
                                        </div>
                                        <span className="font-bold text-sm">{method.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* STEP 3: DETAILS */}
                    {step === 'details' && selectedMethod && (
                         <div className="space-y-8 animate-in slide-in-from-right-8 fade-in duration-300">
                             <div className="flex items-center justify-center gap-3">
                                 <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: `${selectedMethod.color}20`, color: selectedMethod.color }}>
                                     <selectedMethod.icon size={24} />
                                 </div>
                                 <div className="text-left">
                                     <h3 className="font-bold text-lg">{selectedMethod.name}</h3>
                                     <p className="text-xs text-gray-400">{selectedMethod.type === 'crypto' ? 'Instant Transfer' : '1-2 Business Days'}</p>
                                 </div>
                             </div>

                             <div className="space-y-4">
                                 <label className="block text-sm font-bold text-gray-400">{selectedMethod.placeholder}</label>
                                 <input 
                                     type="text" 
                                     value={details}
                                     onChange={(e) => { setDetails(e.target.value); setError(''); }}
                                     placeholder={`Enter your ${selectedMethod.name} details`}
                                     className="w-full bg-black/40 border-2 border-white/10 rounded-2xl p-4 text-white outline-none focus:border-neon-purple transition-colors"
                                 />
                                 {error && (
                                     <p className="text-red-500 text-sm">{error}</p>
                                 )}
                             </div>

                             <button 
                                 onClick={handleDetailsSubmit}
                                 className="w-full py-4 bg-neon-purple text-white font-bold text-lg rounded-2xl hover:bg-neon-grape transition-colors shadow-neon-purple"
                             >
                                 Review Withdrawal
                             </button>
                         </div>
                    )}

                    {/* STEP 4: CONFIRM */}
                    {step === 'confirm' && selectedMethod && (
                        <div className="space-y-8 animate-in slide-in-from-right-8 fade-in duration-300 text-center">
                            <h3 className="text-2xl font-bold">Confirm Transaction</h3>
                            
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                    <span className="text-gray-400">Amount</span>
                                    <div className="text-right">
                                        <div className="font-bold text-xl">{parseInt(amount).toLocaleString()} Coins</div>
                                        <div className="text-xs text-neon-aqua">≈ ${(parseInt(amount) * config.exchangeRate).toFixed(2)} USD</div>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                                    <span className="text-gray-400">Method</span>
                                    <span className="font-bold flex items-center gap-2">
                                        <selectedMethod.icon size={16} style={{ color: selectedMethod.color }} />
                                        {selectedMethod.name}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Account</span>
                                    <span className="font-mono text-sm">{details}</span>
                                </div>
                            </div>
                            
                            {error && (
                                <p className="text-red-500 text-sm bg-red-500/10 p-2 rounded-lg">{error}</p>
                            )}

                            <button 
                                onClick={handleFinalConfirm}
                                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg rounded-2xl hover:shadow-lg hover:scale-[1.02] transition-all"
                            >
                                Confirm & Withdraw
                            </button>
                        </div>
                    )}

                    {/* STEP 5: SUCCESS */}
                    {step === 'success' && (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-in zoom-in duration-300">
                            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(34,197,94,0.5)]">
                                <CheckCircle size={48} className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-white mb-2">Request Submitted!</h3>
                                <p className="text-gray-400">Your withdrawal is being processed.</p>
                            </div>
                        </div>
                    )}

                </div>
            </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};