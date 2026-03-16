'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import AuthGuard from '@/app/components/AuthGuard';
import { useTheme, themes } from '@/app/components/ThemeContext';
import StatusToast from '@/app/components/StatusToast';

export default function WatchlistPage() {
  const [stocks, setStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const { currentTheme, setCurrentTheme, brightness, setBrightness } = useTheme();

  useEffect(() => {
    const storedUser = localStorage.getItem('tradeiq_user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchWatchlist = async () => {
      try {
        const token = localStorage.getItem('tradeiq_token');
        const response = await axios.get('http://localhost:8000/api/watchlist', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStocks(response.data);
      } catch (err) {
        console.error('Failed to fetch watchlist:', err);
        setNotification({ message: 'WATCHLIST_SYNC_ERROR: Repository unavailable.', type: 'error' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchWatchlist();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('tradeiq_token');
    localStorage.removeItem('tradeiq_user');
    router.push('/login');
  };

  const navItems = [
    { name: 'Terminal', href: '/dashboard', active: pathname === '/dashboard' },
    { name: 'Watchlist', href: '/watchlist', active: pathname === '/watchlist' },
    { name: 'Portfolio', href: '/portfolio', active: pathname === '/portfolio' },
    { name: 'History', href: '/history', active: pathname === '/history' },
    { name: 'Backtest', href: '/backtest', active: pathname === '/backtest' },
    { name: 'Pricing', href: '/pricing', active: pathname === '/pricing' },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row overflow-hidden">
        <StatusToast 
          message={notification.message} 
          type={notification.type} 
          onClear={() => setNotification({ message: '', type: 'info' })} 
        />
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

          <div className="p-4 lg:p-6 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full px-5 py-3.5 rounded-2xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-accent-crimson/10 hover:text-accent-crimson hover:border-accent-crimson/20 transition-all"
            >
              Terminate Session
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <header className="h-20 lg:h-24 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-black/10 backdrop-blur-md sticky top-0 z-40">
             <h1 className="text-lg lg:text-xl font-black tracking-tight text-white uppercase italic leading-none">Watchlist_Archive</h1>
             <div className="text-[10px] font-bold text-white/20 uppercase tracking-[0.3em]">SECURED_NODES_ONLY</div>
          </header>

          <div className="p-6 lg:p-10">
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse border border-white/5"></div>
                  ))}
                </div>
            ) : stocks.length === 0 ? (
                <div className="py-20 glass-card rounded-[3rem] border-white/5 border-dashed flex flex-col items-center justify-center text-center">
                   <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Watchlist Empty</h3>
                   <p className="text-sm text-white/30 max-w-xs font-medium uppercase tracking-widest">Add stocks from the Terminal to track them here.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stocks.map((stock) => (
                    <Link href={`/stock/${stock.symbol}`} key={stock.symbol} className="group">
                      <div className="glass-card rounded-[2.5rem] p-8 border-white/5 hover:border-accent-blue/30 hover:bg-white/5 transition-all duration-500 relative overflow-hidden group-hover:-translate-y-1">
                        <div className="mb-8">
                          <h3 className="text-xl font-black text-white tracking-tight uppercase italic truncate">{stock.company_name || stock.symbol}</h3>
                          <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mt-1">{stock.symbol}</p>
                        </div>
                        <div className="flex justify-between items-end pt-4 border-t border-white/5">
                            <div>
                              <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Latest_Signal</div>
                              <div className={`text-xs font-black uppercase ${stock.signal === 'BUY' ? 'text-accent-emerald' : 'text-accent-crimson'}`}>{stock.signal}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Target</div>
                              <div className="text-xs font-black text-white">₹{stock.target}</div>
                            </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
