import { LucideIcon } from 'lucide-react';

export interface AppConfig {
  maintenanceMode: boolean;
  minWithdraw: number;
  exchangeRate: number; // Coins to USD
  dailySpinLimit: number;
  version: string;
  bannerMessage: string;
}

export interface Tool {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
  category: 'Social' | 'Utility' | 'AI' | 'SEO';
  color: string;
}

export interface Task {
  id: string;
  title: string;
  reward: number; // XP or Coins
  type: 'visit' | 'read' | 'watch' | 'quiz';
  duration?: number; // seconds
  completed: boolean;
  url?: string; // Target URL for visits
}

export interface LeaderboardUser {
  id: string;
  rank: number;
  name: string;
  email?: string;
  phoneNumber?: string;
  avatar: string;
  points: number; // This acts as XP
  coins: number;
  level: number;
  isVerified: boolean; 
  emailVerified?: boolean;
  phoneVerified?: boolean;
  verifiedAt?: string;
  isPro: boolean;
  isBlocked: boolean;
  status: 'active' | 'pending';
  // Anti-Fraud
  deviceId?: string;
  lastIp?: string;
  lastLogin?: string;
}

export interface AffiliateOffer {
  id: string;
  title: string;
  payout: string;
  image: string;
  tags: string[];
}

export interface Achievement {
  id: string;
  title: string;
  icon: LucideIcon;
  color: string;
  unlocked: boolean;
  progress: number; // percentage
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userName: string;
  method: string;
  amount: number;
  convertedAmount: string;
  accountDetails: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  date: string;
  ip?: string;
}

export type NotificationType = 'Event' | 'News' | 'Warning' | 'Congratulations' | 'Withdraw';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  image?: string;
  withdrawAmount?: number;
  targetUserIds: string[];
  readBy: string[]; // User IDs who have read this
  createdAt: string;
}