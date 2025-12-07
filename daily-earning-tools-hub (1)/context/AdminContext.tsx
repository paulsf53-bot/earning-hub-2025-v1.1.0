import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    collection, 
    onSnapshot, 
    addDoc, 
    deleteDoc, 
    doc, 
    updateDoc, 
    setDoc,
    query,
    orderBy 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Task, AffiliateOffer, LeaderboardUser, WithdrawRequest, AppConfig } from '../types';
import { TASKS as DEFAULT_TASKS, OFFERS as DEFAULT_OFFERS, LEADERBOARD as DEFAULT_USERS } from '../constants';

interface AdminContextType {
  isAdminOpen: boolean;
  toggleAdmin: () => void;
  isAdminLoggedIn: boolean;
  loginAdmin: (email: string, pass: string) => boolean;
  
  // Data
  tasks: Task[];
  offers: AffiliateOffer[];
  users: LeaderboardUser[];
  withdrawals: WithdrawRequest[];
  config: AppConfig;

  // Actions
  addTask: (task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addOffer: (offer: Partial<AffiliateOffer>) => void;
  deleteOffer: (id: string) => void;
  updateUser: (id: string, updates: Partial<LeaderboardUser>) => void;
  updateWithdrawal: (id: string, status: 'Approved' | 'Rejected') => void;
  updateConfig: (updates: Partial<AppConfig>) => void;
}

const defaultConfig: AppConfig = {
    maintenanceMode: false,
    minWithdraw: 1000,
    exchangeRate: 0.001,
    dailySpinLimit: 5,
    version: '1.0.0',
    bannerMessage: 'Welcome to the Hub!'
};

const AdminContext = createContext<AdminContextType>({
  isAdminOpen: false,
  toggleAdmin: () => {},
  isAdminLoggedIn: false,
  loginAdmin: () => false,
  tasks: [],
  offers: [],
  users: [],
  withdrawals: [],
  config: defaultConfig,
  addTask: () => {},
  deleteTask: () => {},
  addOffer: () => {},
  deleteOffer: () => {},
  updateUser: () => {},
  updateWithdrawal: () => {},
  updateConfig: () => {}
});

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [offers, setOffers] = useState<AffiliateOffer[]>([]);
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawRequest[]>([]);
  const [config, setConfig] = useState<AppConfig>(defaultConfig);

  const toggleAdmin = () => setIsAdminOpen(prev => !prev);

  // --- Real-time Firestore Listeners with Fallbacks ---

  useEffect(() => {
    // 1. Tasks
    const tasksUnsub = onSnapshot(collection(db, 'tasks'), (snapshot) => {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
        if (loaded.length === 0) {
            setTasks(DEFAULT_TASKS); 
        } else {
            setTasks(loaded);
        }
    }, (error) => {
        console.warn("Firestore (Tasks) unavailable, using defaults:", error);
        setTasks(DEFAULT_TASKS);
    });

    // 2. Offers
    const offersUnsub = onSnapshot(collection(db, 'offers'), (snapshot) => {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AffiliateOffer));
        if (loaded.length === 0) {
            setOffers(DEFAULT_OFFERS);
        } else {
            setOffers(loaded);
        }
    }, (error) => {
        console.warn("Firestore (Offers) unavailable, using defaults:", error);
        setOffers(DEFAULT_OFFERS);
    });

    // 3. Users (Admin Only - but we load for leaderboard logic mostly)
    const usersUnsub = onSnapshot(query(collection(db, 'users'), orderBy('points', 'desc')), (snapshot) => {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaderboardUser));
        setUsers(loaded);
    }, (error) => {
        console.warn("Firestore (Users) unavailable, using defaults:", error);
        setUsers(DEFAULT_USERS);
    });

    // 4. Withdrawals
    const withdrawUnsub = onSnapshot(query(collection(db, 'withdrawals'), orderBy('date', 'desc')), (snapshot) => {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawRequest));
        setWithdrawals(loaded);
    }, (error) => {
        console.warn("Firestore (Withdrawals) unavailable:", error);
        setWithdrawals([]);
    });

    // 5. App Config
    const configRef = doc(db, 'appConfig', 'global');
    const configUnsub = onSnapshot(configRef, (docSnap) => {
        if (docSnap.exists()) {
            setConfig(docSnap.data() as AppConfig);
        } else {
            // Init config if missing
            setDoc(configRef, defaultConfig).catch(err => console.warn("Cannot write config:", err));
        }
    }, (error) => {
        console.warn("Firestore (Config) unavailable:", error);
        setConfig(defaultConfig);
    });

    return () => {
        tasksUnsub();
        offersUnsub();
        usersUnsub();
        withdrawUnsub();
        configUnsub();
    };
  }, []);


  const loginAdmin = (email: string, pass: string) => {
      // Hardcoded for demo
      if (email === 'admin@hub.io' && pass === 'admin123') {
          setIsAdminLoggedIn(true);
          return true;
      }
      return false;
  };

  // Helper to handle offline writes
  const safeWrite = async (operation: () => Promise<any>) => {
      try {
          await operation();
      } catch (e) {
          console.warn("Write operation failed (Offline Mode):", e);
          alert("Action simulated (Backend Unavailable)");
      }
  };

  const addTask = async (task: Partial<Task>) => {
    // Optimistic update for demo
    setTasks(prev => [...prev, { id: 'temp_' + Date.now(), ...task } as Task]);
    await safeWrite(() => addDoc(collection(db, 'tasks'), task));
  };

  const deleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    await safeWrite(() => deleteDoc(doc(db, 'tasks', id)));
  };

  const addOffer = async (offer: Partial<AffiliateOffer>) => {
    setOffers(prev => [...prev, { id: 'temp_' + Date.now(), ...offer } as AffiliateOffer]);
    await safeWrite(() => addDoc(collection(db, 'offers'), offer));
  };

  const deleteOffer = async (id: string) => {
    setOffers(prev => prev.filter(o => o.id !== id));
    await safeWrite(() => deleteDoc(doc(db, 'offers', id)));
  };

  const updateUser = async (id: string, updates: Partial<LeaderboardUser>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    await safeWrite(() => updateDoc(doc(db, 'users', id), updates));
  };

  const updateWithdrawal = async (id: string, status: 'Approved' | 'Rejected') => {
      setWithdrawals(prev => prev.map(w => w.id === id ? { ...w, status } : w));
      await safeWrite(() => updateDoc(doc(db, 'withdrawals', id), { status }));
  };

  const updateConfig = async (updates: Partial<AppConfig>) => {
      setConfig(prev => ({ ...prev, ...updates }));
      await safeWrite(() => updateDoc(doc(db, 'appConfig', 'global'), updates));
  };

  return (
    <AdminContext.Provider value={{
      isAdminOpen,
      toggleAdmin,
      isAdminLoggedIn,
      loginAdmin,
      tasks,
      offers,
      users,
      withdrawals,
      config,
      addTask,
      deleteTask,
      addOffer,
      deleteOffer,
      updateUser,
      updateWithdrawal,
      updateConfig
    }}>
      {children}
    </AdminContext.Provider>
  );
};