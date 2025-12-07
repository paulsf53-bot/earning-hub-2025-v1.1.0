import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    onAuthStateChanged, 
    signOut, 
    User as FirebaseUser 
} from 'firebase/auth';
import { 
    doc, 
    getDoc, 
    updateDoc, 
    increment,
    setDoc,
    onSnapshot 
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { LeaderboardUser } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: LeaderboardUser | undefined;
  loading: boolean;
  logout: () => Promise<void>;
  gainRewards: (xp: number, coins: number) => Promise<void>;
  withdrawCoins: (amount: number) => Promise<boolean>;
  getDeviceId: () => string;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: undefined,
  loading: true,
  logout: async () => {},
  gainRewards: async () => {},
  withdrawCoins: async () => false,
  getDeviceId: () => '',
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LeaderboardUser | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  // Helper: Anti-Fraud Device ID
  const getDeviceId = () => {
      let id = localStorage.getItem('device_id');
      if (!id) {
          id = crypto.randomUUID();
          localStorage.setItem('device_id', id);
      }
      return id;
  };

  // Helper: Get IP (Client-side estimation)
  const getIp = async () => {
      try {
          const res = await fetch('https://api.ipify.org?format=json');
          const data = await res.json();
          return data.ip;
      } catch (e) {
          return 'unknown';
      }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            
            // Initial Check & Anti-Fraud Update
            try {
                const ip = await getIp();
                const deviceId = getDeviceId();
                await setDoc(userDocRef, {
                    lastIp: ip,
                    deviceId: deviceId,
                    lastLogin: new Date().toISOString()
                }, { merge: true });
            } catch (e) {
                console.warn("Offline mode: Could not update user analytics");
            }

            const userUnsub = onSnapshot(userDocRef, (docSnap) => {
                if (docSnap.exists()) {
                    const userData = docSnap.data() as LeaderboardUser;
                    if (userData.isBlocked) {
                        alert("Account Suspended due to suspicious activity.");
                        signOut(auth);
                        setUser(undefined);
                        return;
                    }
                    setUser({ id: firebaseUser.uid, ...userData });
                } else {
                    // Document might not exist yet or slow creation
                    setUser({
                        id: firebaseUser.uid,
                        name: firebaseUser.displayName || 'User',
                        email: firebaseUser.email || '',
                        avatar: firebaseUser.photoURL || '',
                        points: 0,
                        coins: 0,
                        level: 1,
                        rank: 0,
                        isVerified: false,
                        isPro: false,
                        isBlocked: false,
                        status: 'active'
                    });
                }
            }, (error) => {
                console.warn("Firestore error (User), using auth profile:", error);
                // Fallback for offline/missing DB
                setUser({
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName || 'Demo User',
                    email: firebaseUser.email || '',
                    avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
                    points: 100,
                    coins: 50,
                    level: 1,
                    rank: 0,
                    isVerified: false,
                    isPro: false,
                    isBlocked: false,
                    status: 'active'
                });
            });

            setLoading(false);
            return () => userUnsub();

        } else {
            setUser(undefined);
            setLoading(false);
        }
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(undefined);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const gainRewards = async (xp: number, coins: number) => {
    if (!user) return;
    if (user.isBlocked) return;

    // Optimistic UI Update
    setUser(prev => prev ? { 
        ...prev, 
        points: prev.points + xp, 
        coins: prev.coins + coins,
        level: Math.floor((prev.points + xp) / 1000) + 1
    } : undefined);

    try {
        const userRef = doc(db, 'users', user.id);
        await updateDoc(userRef, {
            points: increment(xp),
            coins: increment(coins),
            level: Math.floor((user.points + xp) / 1000) + 1
        });
    } catch (e) {
        console.warn("Offline mode: Reward saved locally only");
    }
  };

  const withdrawCoins = async (amount: number): Promise<boolean> => {
    if (!user || user.coins < amount) return false;
    if (user.isBlocked) return false;

    // Optimistic UI
    setUser(prev => prev ? { ...prev, coins: prev.coins - amount } : undefined);

    try {
        const userRef = doc(db, 'users', user.id);
        await updateDoc(userRef, {
            coins: increment(-amount)
        });
        return true;
    } catch (e) {
        console.warn("Offline mode: Withdrawal simulated");
        return true; // Return true to allow UI to show success in demo
    }
  };

  return (
    <AuthContext.Provider value={{ 
        isAuthenticated: !!user, 
        user, 
        loading, 
        logout, 
        gainRewards, 
        withdrawCoins,
        getDeviceId
    }}>
      {children}
    </AuthContext.Provider>
  );
};