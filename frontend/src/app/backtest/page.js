'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import AuthGuard from '@/app/components/AuthGuard';
import StatusToast from '@/app/components/StatusToast';

function MiniEquityChart({ curve }) {
  if (!curve || curve.length === 0) return null;

  const values = curve.map(c => c.equity);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 100;
  const h = 60;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  const isProfit = values[values.length - 1] >= values[0];
  const lineColor = isProfit ? '#10b981' : '#ef4444';
  const lastPt = points.split(' ').pop();
  const [lx, ly] = lastPt.split(',').map(Number);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20" preserveAspectRatio="none">
      <defs>
        <linearGradient id="eq-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${h} ${points} ${w},${h}`}
        fill="url(#eq-grad)"
      />
      <polyline
        points={points}
        fill="none"
        stroke={lineColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lx} cy={ly} r="3" fill={lineColor} />
    </svg>
  );
}

export default function BacktestPage() {
  const [symbol, setSymbol] = useState('');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const pathname = usePathname();

  const navItems = [
    { name: 'Terminal', href: '/dashboard' },
    { name: 'Watchlist', href: '/watchlist' },
    { name: 'Portfolio', href: '/portfolio' },
    { name: 'History', href: '/history' },
    { name: 'Backtest', href: '/backtest' },
    { name: 'Pricing', href: '/pricing' },
  ];

  const handleRun = async () => {
    if (!symbol.trim()) {
      setNotification({ message: 'ENTER A VALID STOCK SYMBOL', type: 'error' });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const token = localStorage.getItem('tradeiq_token');
      const res = await axios.get(
        `http://localhost:8000/api/backtest/${symbol.toUpperCase()}?start=${startDate}&end=${endDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(res.data);
      setNotification({ message: `BACKTEST COMPLETE: ${res.data.symbol}`, type: 'success' });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Backtest engine error.';
      setNotification({ message: `ERROR: ${msg}`, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const isProfit = result && result.summary.total_return_pct >= 0;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row overflow-hidden">
        <StatusToast
          message={notification.message}
          type={notification.type}
          onClear={() => setNotification({ message: '', type: 'info' })}
        />

        {/* Sidebar */}
        <aside className="w-full lg:w-64 border-b lg:border-r border-white/5 bg-black/20 backdrop-blur-3xl flex flex-col">
          <div className="p-6 lg:p-8 border-b border-white/5">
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
                  pathname === item.href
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
              onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
              className="w-full px-5 py-3.5 rounded-2xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-white/40 hover:bg-accent-crimson/10 hover:text-accent-crimson hover:border-accent-crimson/20 transition-all"
            >
              Terminate Session
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          <header className="h-20 lg:h-24 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-black/10 backdrop-blur-md sticky top-0 z-40">
            <div>
              <h1 className="text-lg lg:text-xl font-black tracking-tight text-white uppercase italic leading-none">Backtest_Engine</h1>
              <p className="text-[9px] lg:text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mt-1">MA 5/20 Crossover Strategy | Historical Simulation</p>
            </div>
          </header>

          <div className="p-6 lg:p-10 max-w-5xl">

            {/* Config Card */}
            <div className="glass-card rounded-[2.5rem] p-8 border-white/5 mb-8">
              <div className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em] mb-6">Configure_Simulation</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-2">Stock_Symbol</label>
                  <input
                    id="backtest-symbol"
                    type="text"
                    value={symbol}
                    onChange={e => setSymbol(e.target.value)}
                    placeholder="e.g. RELIANCE.NS"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder-white/20 focus:outline-none focus:border-accent-blue/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-2">Start_Date</label>
                  <input
                    id="backtest-start"
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-accent-blue/50 transition-all [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black text-white/40 uppercase tracking-widest mb-2">End_Date</label>
                  <input
                    id="backtest-end"
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-accent-blue/50 transition-all [color-scheme:dark]"
                  />
                </div>
              </div>
              <button
                id="run-backtest-btn"
                onClick={handleRun}
                disabled={isLoading}
                className="mt-6 px-8 py-3.5 rounded-2xl bg-accent-blue text-white text-xs font-black uppercase tracking-widest glow-blue hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? 'Running_Simulation...' : 'Run_Backtest →'}
              </button>
            </div>

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="space-y-4">
                <div className="h-32 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
                <div className="h-48 rounded-3xl bg-white/5 animate-pulse border border-white/5" />
              </div>
            )}

            {/* Results */}
            {result && !isLoading && (
              <div className="space-y-6 animate-fadeIn">

                {/* Summary Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total_Return', value: `${result.summary.total_return_pct > 0 ? '+' : ''}${result.summary.total_return_pct}%`, color: isProfit ? 'text-accent-emerald' : 'text-accent-crimson' },
                    { label: 'Win_Rate', value: `${result.summary.win_rate_pct}%`, color: 'text-accent-blue' },
                    { label: 'Max_Drawdown', value: `${result.summary.max_drawdown_pct}%`, color: 'text-accent-crimson' },
                    { label: 'Total_Trades', value: result.summary.total_trades, color: 'text-white' },
                  ].map(stat => (
                    <div key={stat.label} className="glass-card rounded-2xl p-5 border-white/5">
                      <div className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">{stat.label}</div>
                      <div className={`text-xl font-black italic tracking-tighter ${stat.color}`}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                {/* Capital Summary */}
                <div className="glass-card rounded-[2.5rem] p-8 border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <div className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em]">Equity_Curve — {result.symbol}</div>
                    <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${isProfit ? 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20' : 'bg-accent-crimson/10 text-accent-crimson border-accent-crimson/20'}`}>
                      {isProfit ? '↑ PROFITABLE' : '↓ DRAWDOWN'}
                    </div>
                  </div>
                  <MiniEquityChart curve={result.equity_curve} />
                  <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                    <div>
                      <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Initial_Capital</div>
                      <div className="text-sm font-black text-white">₹{result.summary.initial_capital.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Final_Equity</div>
                      <div className={`text-sm font-black ${isProfit ? 'text-accent-emerald' : 'text-accent-crimson'}`}>₹{result.summary.final_equity.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">Strategy</div>
                      <div className="text-sm font-black text-accent-blue">{result.strategy}</div>
                    </div>
                  </div>
                </div>

                {/* Recent Trades */}
                {result.recent_trades && result.recent_trades.length > 0 && (
                  <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/5">
                    <div className="p-6 border-b border-white/5 bg-white/5">
                      <div className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Recent_Trade_Log</div>
                    </div>
                    <div className="divide-y divide-white/5">
                      {result.recent_trades.map((t, i) => (
                        <div key={i} className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-all">
                          <div className="text-[10px] font-bold text-white/40 tabular-nums">{t.date}</div>
                          <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${t.action === 'BUY' ? 'bg-accent-emerald/10 text-accent-emerald border border-accent-emerald/20' : 'bg-accent-crimson/10 text-accent-crimson border border-accent-crimson/20'}`}>
                            {t.action}
                          </span>
                          <div className="text-xs font-bold text-white">₹{t.price?.toFixed(2)}</div>
                          {t.pnl !== undefined && (
                            <div className={`text-xs font-black italic ${t.pnl >= 0 ? 'text-accent-emerald' : 'text-accent-crimson'}`}>
                              {t.pnl >= 0 ? '+' : ''}₹{t.pnl.toFixed(2)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Data Source Note */}
                {result.data_source === 'synthetic' && (
                  <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest text-center">
                    ⚠ Synthetic data used — not enough historical price records in DB for {result.symbol}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
