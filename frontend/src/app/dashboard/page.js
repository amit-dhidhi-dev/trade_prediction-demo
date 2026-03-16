'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import AuthGuard from '@/app/components/AuthGuard';
import { useTheme, themes } from '@/app/components/ThemeContext';
import StatusToast from '@/app/components/StatusToast';

export default function Dashboard() {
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

    const fetchStocks = async () => {
      try {
        const token = localStorage.getItem('tradeiq_token');
        const response = await axios.get('http://localhost:8000/api/predictions/today', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStocks(response.data);
      } catch (err) {
        console.error('Failed to fetch stocks:', err);
        if (err.response?.status === 402 || err.response?.status === 403) {
          router.push('/pricing');
        } else {
          setNotification({ message: 'NETWORK_LAG: Synchronizing universe nodes...', type: 'info' });
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchStocks();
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
        {/* Terminal Sidebar */}
        <aside className="w-full lg:w-64 border-b lg:border-r border-white/5 bg-black/20 backdrop-blur-3xl flex flex-col">
          <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between lg:block">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-blue flex items-center justify-center text-white font-black shadow-lg glow-blue">
                IQ
              </div>
              <span className="text-xl font-black tracking-tighter uppercase italic text-white leading-none">TradeIQ</span>
            </Link>
            {/* Mobile Nav Toggle could go here */}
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

          <div className="p-4 lg:p-6 border-t border-white/5 space-y-6">
            {/* Theme Controls */}
            <div className="p-5 glass-card rounded-[2rem] border-white/5">
              <div className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-4">Aesthetic_Control</div>
              <div className="flex gap-2 mb-4">
                 {Object.keys(themes).map(t => (
                   <button 
                     key={t}
                     onClick={() => setCurrentTheme(t)}
                     className={`w-6 h-6 rounded-full border-2 transition-all ${currentTheme === t ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'}`}
                     style={{ backgroundColor: `rgb(${themes[t]['--accent-color']})` }}
                     title={`${t} theme`}
                   />
                 ))}
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-[8px] font-black text-white/20 uppercase">
                    <span>Brightness</span>
                    <span>{brightness}%</span>
                 </div>
                 <input 
                   type="range" 
                   min="50" 
                   max="120" 
                   value={brightness}
                   onChange={(e) => setBrightness(e.target.value)}
                   className="w-full accent-accent-blue h-1 bg-white/5 rounded-full appearance-none cursor-pointer"
                 />
              </div>
            </div>

            <div className="p-5 glass-card rounded-[2rem] border-white/5">
              <div className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Session_ID</div>
              <div className="text-xs font-bold text-accent-blue tracking-tight truncate">TK-29402-BETA</div>
            </div>
            
            <button 
              onClick={handleLogout}
              className="w-full px-5 py-3.5 rounded-2xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-accent-crimson/10 hover:text-accent-crimson hover:border-accent-crimson/20 transition-all"
            >
              Terminate Session
            </button>
          </div>
        </aside>

        {/* Main Terminal Content */}
        <main className="flex-1 overflow-y-auto">
          <header className="h-20 lg:h-24 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-black/10 backdrop-blur-md sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-lg lg:text-xl font-black tracking-tight text-white uppercase italic leading-none">Quant_Signal_Terminal</h1>
                <p className="text-[8px] lg:text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] lg:tracking-[0.3em] mt-1 lg:mt-2">NIFTY_Universe | Live_Intelligence</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 lg:gap-8">
              <div className="text-right hidden sm:block">
                <div className="text-[9px] font-black text-white/30 uppercase tracking-widest">Operator</div>
                <div className="text-xs font-bold text-white max-w-[120px] truncate">{user?.email || 'N/A'}</div>
              </div>
              <div className={`px-3 lg:px-4 py-1.5 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${user?.plan && user.plan !== 'Free' ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20' : 'bg-white/5 text-white/30'}`}>
                {user?.plan || 'Free'}_Access
              </div>
            </div>
          </header>

          <div className="p-6 lg:p-10">
            {/* Status Bar */}
            <div className="mb-10 lg:mb-12 grid grid-cols-2 md:grid-cols-4 gap-4">
               {[
                 { label: 'System_Status', value: 'OPTIMAL', color: 'text-accent-emerald' },
                 { label: 'Latency_Delta', value: '14.2ms', color: 'text-white' },
                 { label: 'Model_Ensemble', value: 'ACTIVE', color: 'text-accent-blue' },
                 { label: 'Universe_Count', value: '50_STOCKS', color: 'text-white' },
               ].map((stat) => (
                 <div key={stat.label} className="px-5 py-4 glass-card rounded-2xl border-white/5">
                    <div className="text-[8px] lg:text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">{stat.label}</div>
                    <div className={`text-xs lg:text-sm font-black tracking-tight ${stat.color}`}>{stat.value}</div>
                 </div>
               ))}
            </div>

            <section>
              <div className="flex items-center justify-between mb-8">
                 <h2 className="text-sm font-black text-white uppercase tracking-[0.3em]">High_Confidence_Projections</h2>
                 <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{new Date().toDateString()}</div>
              </div>
              
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-64 rounded-3xl bg-white/5 animate-pulse border border-white/5"></div>
                  ))}
                </div>
              ) : stocks.length === 0 ? (
                <div className="py-20 glass-card rounded-[3rem] border-white/5 border-dashed flex flex-col items-center justify-center text-center">
                   <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6 text-white/20 text-2xl font-black italic">!</div>
                   <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">Universe Offline</h3>
                   <p className="text-sm text-white/30 max-w-xs font-medium">Predictions are currently unavailable. The Indian market may be closed or the data ingestion cycle is resetting.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {stocks.map((stock) => (
                    <Link href={`/stock/${stock.stock_symbol}`} key={stock.stock_symbol} className="group">
                      <div className="glass-card rounded-[2.5rem] p-8 border-white/5 hover:border-accent-blue/30 hover:bg-white/5 transition-all duration-500 relative overflow-hidden group-hover:-translate-y-1">
                        <div className="absolute top-0 right-0 p-8 flex flex-col items-end">
                           <button 
                             onClick={(e) => {
                               e.preventDefault();
                               axios.post(`http://localhost:8000/api/watchlist/${stock.stock_symbol}`, {}, {
                                 headers: { Authorization: `Bearer ${localStorage.getItem('tradeiq_token')}` }
                               }).then(() => setNotification({ message: `WATCHLIST: ${stock.stock_symbol} node secured.`, type: 'info' }));
                             }}
                             className="p-2 rounded-xl bg-white/5 hover:bg-accent-blue/20 text-white/30 hover:text-accent-blue transition-all"
                             title="Add to Watchlist"
                           >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                              </svg>
                           </button>
                           <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${stock.signal === 'BUY' ? 'bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20 glow-emerald' : 'bg-accent-crimson/10 text-accent-crimson border border-accent-crimson/20'}`}>
                             {stock.signal}
                           </div>
                        </div>
                        
                        <div className="mb-8">
                          <h3 className="text-xl font-black text-white tracking-tight uppercase italic truncate">{stock.company_name || stock.stock_symbol}</h3>
                          <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] mt-1">{stock.stock_symbol} | Instrument_Core</p>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex justify-between items-end">
                            <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">AI_Confidence</span>
                            <span className="text-xl font-black text-accent-blue italic leading-none">{Math.round(stock.confidence_score)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                             <div 
                               className="h-full bg-accent-blue group-hover:bg-accent-blue/80 transition-all rounded-full" 
                               style={{ width: `${stock.confidence_score}%` }}
                             ></div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                            <div>
                              <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Projection</div>
                              <div className="text-xs font-black text-accent-emerald tracking-tighter">₹{stock.target_price}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Exposure_Stop</div>
                              <div className="text-xs font-black text-accent-crimson tracking-tighter">₹{stock.stop_loss}</div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-8 flex items-center justify-between">
                           <div className="text-[9px] font-bold text-white/20 tracking-tighter uppercase tabular-nums">Best_Entry: {stock.best_entry_time}</div>
                           <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <svg className="w-3 h-3 text-accent-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                              </svg>
                           </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}

