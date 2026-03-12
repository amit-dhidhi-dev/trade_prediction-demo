'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import AuthGuard from '@/app/components/AuthGuard';
import { useTheme, themes } from '@/app/components/ThemeContext';

export default function PortfolioPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentTheme, setCurrentTheme } = useTheme();

  const navItems = [
    { name: 'Terminal', href: '/dashboard', active: pathname === '/dashboard' },
    { name: 'Watchlist', href: '/watchlist', active: pathname === '/watchlist' },
    { name: 'Portfolio', href: '/portfolio', active: pathname === '/portfolio' },
    { name: 'History', href: '/history', active: pathname === '/history' },
    { name: 'Pricing', href: '/pricing', active: pathname === '/pricing' },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row overflow-hidden font-sans">
        <aside className="w-full lg:w-64 border-b lg:border-r border-white/5 bg-black/20 backdrop-blur-3xl flex flex-col">
          <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between lg:block">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-blue flex items-center justify-center text-white font-black shadow-lg glow-blue">IQ</div>
              <span className="text-xl font-black tracking-tighter uppercase italic text-white leading-none">TradeIQ</span>
            </Link>
          </div>
          <nav className="p-4 lg:p-6 space-y-2 flex-grow">
            {navItems.map((item) => (
              <Link 
                key={item.name} 
                href={item.href}
                className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl text-xs font-black uppercase tracking-[0.15em] transition-all ${
                  item.active 
                    ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto bg-black/10">
          <header className="h-20 lg:h-24 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-black/10 backdrop-blur-md sticky top-0 z-40">
             <h1 className="text-lg lg:text-xl font-black tracking-tight text-white uppercase italic leading-none">Portfolio_Matrix</h1>
             <div className="text-[10px] font-bold text-accent-emerald uppercase tracking-[0.3em]">LIVE_ALPHA_TRACKING</div>
          </header>

          <div className="p-10 flex flex-col items-center justify-center min-h-[70vh]">
             <div className="relative mb-10">
                <div className="w-32 h-32 rounded-full border-2 border-accent-blue/20 flex items-center justify-center animate-pulse">
                   <div className="w-24 h-24 rounded-full border-4 border-accent-blue border-t-transparent animate-spin"></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-accent-blue font-black italic text-xl">IQ</div>
             </div>
             
             <h2 className="text-2xl font-black text-white uppercase tracking-[0.5em] mb-4">Node_Under_Construction</h2>
             <p className="text-white/30 text-xs font-bold uppercase tracking-[0.2em] max-w-sm text-center leading-relaxed">
               The Portfolio matrix is currently undergoing final calibration. Real-time alpha tracking and risk management modules will be active in the next operational cycle.
             </p>
             
             <div className="mt-12 grid grid-cols-3 gap-8 opacity-20 filter grayscale">
                {[1,2,3].map(i => (
                  <div key={i} className="w-32 h-16 glass-card rounded-2xl border-white/5"></div>
                ))}
             </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
