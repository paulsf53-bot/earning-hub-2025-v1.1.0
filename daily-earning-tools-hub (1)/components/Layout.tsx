import React from 'react';
import { Navigation } from './Navigation';
import { ParticleBackground } from './Background';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen text-white font-sans selection:bg-neon-aqua selection:text-black">
      <ParticleBackground />
      <Header />
      
      <main className="relative z-10">
        {children}
      </main>

      <Navigation />
    </div>
  );
};