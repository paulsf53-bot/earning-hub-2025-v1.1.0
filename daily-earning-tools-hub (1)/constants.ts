import { 
  Youtube, Facebook, Keyboard, Receipt, Bot, 
  Hash, Search, Activity
} from 'lucide-react';
import { Tool, Task, LeaderboardUser, AffiliateOffer } from './types';

export const TOOLS: Tool[] = [
  { id: '1', title: 'YT Thumbnail', icon: Youtube, description: 'Download High-Res Thumbnails', category: 'Social', color: '#FF0000' },
  { id: '2', title: 'FB Video Downloader', icon: Facebook, description: 'Save Videos Instantly', category: 'Social', color: '#1877F2' },
  { id: '3', title: 'Speed Typer', icon: Keyboard, description: 'Test & Improve WPM', category: 'Utility', color: '#00FFF6' },
  { id: '4', title: 'Salary Generator', icon: Receipt, description: 'Create Mock Slips', category: 'Utility', color: '#A020F0' },
  { id: '5', title: 'AI Prompt Maker', icon: Bot, description: 'Craft Perfect Prompts', category: 'AI', color: '#4d2cff' },
  { id: '6', title: 'Meta Tag Gen', icon: Hash, description: 'Boost SEO Metadata', category: 'SEO', color: '#FFA500' },
  { id: '7', title: 'Speed Check', icon: Activity, description: 'Analyze Site Performance', category: 'Utility', color: '#32CD32' },
  { id: '8', title: 'Keyword Tool', icon: Search, description: 'Find Trending Keywords', category: 'SEO', color: '#FFD700' },
];

export const TASKS: Task[] = [
  { id: 't1', title: 'Visit Partner Site', reward: 50, type: 'visit', duration: 30, completed: false },
  { id: 't2', title: 'Read "Future of AI"', reward: 30, type: 'read', duration: 15, completed: true },
  { id: 't3', title: 'Watch Daily Ad', reward: 100, type: 'watch', duration: 30, completed: false },
  { id: 't4', title: 'Daily Tech Quiz', reward: 75, type: 'quiz', completed: false },
];

export const LEADERBOARD: LeaderboardUser[] = [
  { id: 'u1', rank: 1, name: 'CyberKing', avatar: 'https://picsum.photos/seed/u1/100/100', points: 15400, coins: 5000, level: 42, isVerified: true, isPro: true, isBlocked: false, status: 'active' },
  { id: 'u2', rank: 2, name: 'NeonRider', avatar: 'https://picsum.photos/seed/u2/100/100', points: 14200, coins: 4200, level: 39, isVerified: true, isPro: false, isBlocked: false, status: 'active' },
  { id: 'u3', rank: 3, name: 'GlitchQueen', avatar: 'https://picsum.photos/seed/u3/100/100', points: 13850, coins: 3800, level: 38, isVerified: true, isPro: false, isBlocked: false, status: 'active' },
  { id: 'u4', rank: 4, name: 'PixelPirate', avatar: 'https://picsum.photos/seed/u4/100/100', points: 11000, coins: 2100, level: 30, isVerified: false, isPro: false, isBlocked: false, status: 'active' },
  { id: 'u5', rank: 5, name: 'DataDrifter', avatar: 'https://picsum.photos/seed/u5/100/100', points: 10500, coins: 1500, level: 28, isVerified: false, isPro: false, isBlocked: false, status: 'active' },
];

export const OFFERS: AffiliateOffer[] = [
  { id: 'o1', title: 'Crypto Exchange Pro', payout: '$25.00', image: 'https://picsum.photos/seed/crypto/300/200', tags: ['Trending', 'Finance'] },
  { id: 'o2', title: 'VPN Secure Life', payout: '$12.50', image: 'https://picsum.photos/seed/vpn/300/200', tags: ['Verified', 'Security'] },
  { id: 'o3', title: 'AI Art Generator', payout: '$40.00', image: 'https://picsum.photos/seed/aiart/300/200', tags: ['Hot', 'Creative'] },
];

export const BLOGS = [
  { id: 'b1', title: 'Maximizing Daily Earnings', image: 'https://picsum.photos/seed/b1/400/250', category: 'Tips' },
  { id: 'b2', title: 'Top 5 AI Tools of 2024', image: 'https://picsum.photos/seed/b2/400/250', category: 'Tech' },
  { id: 'b3', title: 'Crypto Trends Explained', image: 'https://picsum.photos/seed/b3/400/250', category: 'Finance' },
];