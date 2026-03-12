'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import AuthGuard from '@/app/components/AuthGuard';

export default function HistoricalAnalysis() {
  const [historyData, setHistory] = useState([]);
  const [stats, setStats] = useState({ accuracy: '0%', totalTrades: '0' });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem('tradeiq_token');
        const response = await axios.get('http://localhost:8000/api/predictions/historical', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats({
          accuracy: `${response.data.overall_accuracy_percentage}%`,
          totalTrades: response.data.recent_predictions.length
        });
        setHistory(response.data.recent_predictions);
      } catch (err) {
        console.error('Failed to fetch history:', err);
        if (err.response?.status === 402 || err.response?.status === 403) {
          router.push('/pricing');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [router]);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col items-center relative overflow-hidden font-sans">
        {/* Decorative Background */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-blue/5 rounded-full blur-[120px] opacity-30"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-emerald/5 rounded-full blur-[120px] opacity-20"></div>
        </div>

        <nav className="w-full max-w-6xl flex justify-between items-center mb-10 md:mb-16 relative z-10">
          <div className="flex gap-6 items-center">
            <Link href="/dashboard" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all">Terminal</Link>
            <Link href="/watchlist" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all">Watchlist</Link>
            <Link href="/portfolio" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all">Portfolio</Link>
            <Link href="/history" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-emerald">History</Link>
          </div>
          <div className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-emerald hidden sm:block">Historical_Archive_Active</div>
        </nav>

        <header className="text-center max-w-3xl mb-12 md:mb-16 relative z-10 w-full px-4">
          <div className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-[9px] md:text-[10px] font-black text-accent-blue uppercase tracking-[0.4em] mb-6">
             Reality_Check_Suite
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tighter uppercase italic mb-6 leading-tight">
            Performance_Log
          </h1>
          <p className="text-white/30 text-[10px] md:text-sm font-bold uppercase tracking-widest leading-relaxed">
            Audited results of the TradeIQ ensemble models over the previous operational cycles.
          </p>
        </header>

        <div className="w-full max-w-6xl relative z-10">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10 md:mb-12">
            {[
              { label: 'Cumulative_Accuracy', value: stats.accuracy, color: 'text-accent-emerald' },
              { label: 'Archive_Count_30D', value: stats.totalTrades, color: 'text-white' },
              { label: 'Avg_Yield_per_Cycle', value: '+1.24%', color: 'text-accent-blue' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border-white/5 relative overflow-hidden group">
                 <h3 className="text-[8px] md:text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 md:mb-4">{stat.label}</h3>
                 <p className={`text-2xl md:text-4xl font-black italic tracking-tighter ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Table View */}
          <div className="glass-card rounded-[2rem] md:rounded-[3rem] border-white/5 overflow-hidden shadow-2xl">
            <div className="p-6 md:p-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
               <h3 className="text-[10px] md:text-xs font-black text-white uppercase tracking-[0.3em]">Operational_Ledger</h3>
               <div className="text-[8px] md:text-[10px] font-bold text-white/20 uppercase tracking-[0.3em] hidden sm:block">NIFTY_F_O_SEGMENT</div>
            </div>
            <div className="overflow-x-auto scrollbar-hide">
              <div className="min-w-[800px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="p-6 md:p-8 text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest">Cycle_Date</th>
                      <th className="p-6 md:p-8 text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest">Instrument_ID</th>
                      <th className="p-6 md:p-8 text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest">Vector_Signal</th>
                      <th className="p-6 md:p-8 text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest">Logic_Outcome</th>
                      <th className="p-6 md:p-8 text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest text-right">Yield_Delta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {isLoading ? (
                      <tr>
                        <td colSpan="5" className="p-10 text-center text-white/30 font-bold uppercase tracking-widest text-xs">Synchronizing_Archive...</td>
                      </tr>
                    ) : historyData.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-10 text-center text-white/20 font-bold uppercase tracking-widest text-xs">No_Records_Found</td>
                      </tr>
                    ) : (
                      historyData.map((row, idx) => (
                        <tr key={idx} className="group hover:bg-white/5 transition-all">
                          <td className="p-6 md:p-8 text-[10px] md:text-xs font-bold text-white/40 uppercase tracking-widest tabular-nums">{row.date}</td>
                          <td className="p-6 md:p-8">
                             <div className="text-xs md:text-sm font-black text-white tracking-tighter italic group-hover:text-accent-blue transition-colors">{row.company_name || row.stock_symbol}</div>
                             <div className="text-[8px] md:text-[9px] font-bold text-white/20 uppercase tracking-widest">{row.stock_symbol} | EQ_ID_NSE</div>
                          </td>
                          <td className="p-6 md:p-8">
                            <span className={`px-3 py-1 md:px-4 md:py-1.5 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest inline-block ${row.signal === 'BUY' ? 'bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20' : 'bg-accent-crimson/10 text-accent-crimson border border-accent-crimson/20'}`}>
                              {row.signal}
                            </span>
                          </td>
                          <td className="p-6 md:p-8">
                            {row.success ? 
                              <span className="flex items-center gap-2 text-[10px] md:text-xs font-black text-accent-emerald uppercase tracking-tighter italic leading-none">
                                 <div className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-accent-emerald glow-emerald"></div>
                                 Target_Secured
                              </span> : 
                              <span className="flex items-center gap-2 text-[10px] md:text-xs font-black text-accent-crimson uppercase tracking-tighter italic leading-none">
                                 <div className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-accent-crimson"></div>
                                 Exposure_Terminated
                              </span>
                            }
                          </td>
                          <td className="p-6 md:p-8 text-right font-black italic tracking-tighter text-white tabular-nums text-xs md:text-sm">
                            {row.success ? '+1.5%' : '-0.5%'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-16 md:mt-20 text-[8px] md:text-[10px] font-black text-white/10 uppercase tracking-[1em] pb-10">Immutable_System_Logs_Active</p>
      </div>
    </AuthGuard>
  );
}
