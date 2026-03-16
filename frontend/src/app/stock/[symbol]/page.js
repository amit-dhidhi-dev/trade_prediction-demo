'use client';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import AuthGuard from '@/app/components/AuthGuard';
import { createChart } from 'lightweight-charts';

export default function StockDetailPage() {
  const params = useParams();
  const symbol = params.symbol || "UNKNOWN";
  const [stock, setStock] = useState(null);
  const [sentiment, setSentiment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const fetchStockData = async () => {
      try {
        const token = localStorage.getItem('tradeiq_token');
        const [detailsRes, historyRes, sentimentRes] = await Promise.all([
          axios.get(`http://localhost:8000/api/predictions/${symbol}`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`http://localhost:8000/api/stocks/${symbol}/history`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`http://localhost:8000/api/sentiment/${symbol}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: null }))
        ]);
        
        setStock(detailsRes.data);
        if (sentimentRes.data) setSentiment(sentimentRes.data);
        
        if (chartContainerRef.current && historyRes.data.length > 0) {
          // Clean up old chart if exists
          if (chartRef.current) {
            chartRef.current.remove();
          }

          const chart = createChart(chartContainerRef.current, {
            layout: {
              background: { color: 'transparent' },
              textColor: 'rgba(255, 255, 255, 0.4)',
            },
            grid: {
              vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
              horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
            },
            width: chartContainerRef.current.clientWidth,
            height: chartContainerRef.current.clientHeight,
            timeScale: {
              borderColor: 'rgba(255, 255, 255, 0.1)',
            },
          });

          const candlestickSeries = chart.addCandlestickSeries({
            upColor: '#10b981',
            downColor: '#ef4444',
            borderVisible: false,
            wickUpColor: '#10b981',
            wickDownColor: '#ef4444',
          });

          const chartData = historyRes.data.map(d => ({
            time: d.date,
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
          }));

          candlestickSeries.setData(chartData);
          chart.timeScale().fitContent();
          chartRef.current = chart;

          const handleResize = () => {
            chart.applyOptions({ width: chartContainerRef.current.clientWidth });
          };
          window.addEventListener('resize', handleResize);
          return () => window.removeEventListener('resize', handleResize);
        }
      } catch (err) {
        console.error('Failed to fetch stock details:', err);
        const status = err.response?.status;
        if (status === 402 || status === 403) {
           setError('SUBSCRIPTION_REQUIRED: Upgrade your plan to access deep intelligence analysis.');
        } else if (status === 401) {
           setError('AUTH_REQUIRED: Your session has expired. Please re-authenticate.');
        } else if (status === 404) {
           setError(`SYMBOL_NOT_FOUND: ${symbol} is not currently indexed in the active neural grid.`);
        } else {
           setError('DATA_SOURCE_OFFLINE: Target node unreachable. Check your uplink connection.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    if (symbol !== "UNKNOWN") fetchStockData();
  }, [symbol, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-accent-blue border-t-transparent rounded-full animate-spin mb-6 mx-auto"></div>
          <p className="text-xs font-black text-white/40 uppercase tracking-[0.5em]">Synchronizing_Nodes...</p>
        </div>
      </div>
    );
  }

  if (error || !stock) {
    const isSubError = error?.includes('SUBSCRIPTION_REQUIRED');
    const isAuthError = error?.includes('AUTH_REQUIRED');

    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="glass-card p-10 rounded-[3rem] border-accent-crimson/20 bg-accent-crimson/5 text-center max-w-md w-full animate-in fade-in zoom-in duration-500">
           <div className="text-accent-crimson text-4xl mb-6 italic font-black tracking-tighter">
             {isSubError ? 'ACCESS_DENIED' : isAuthError ? 'SESSION_EXPIRED' : 'DATA_LOSS'}
           </div>
           <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest leading-relaxed mb-8">
             {error || "The requested node does not exist in the current grid sequence."}
           </p>
           
           <div className="flex flex-col gap-4">
             {isSubError ? (
               <Link href="/pricing" className="px-10 py-4 rounded-2xl bg-accent-blue text-white text-[10px] font-black uppercase tracking-[0.3em] hover:opacity-90 transition-all shadow-lg glow-blue">Upgrade_Vector</Link>
             ) : isAuthError ? (
               <Link href="/login" className="px-10 py-4 rounded-2xl bg-accent-blue text-white text-[10px] font-black uppercase tracking-[0.3em] hover:opacity-90 transition-all shadow-lg glow-blue">Re-Connect_Neural_Link</Link>
             ) : (
               <Link href="/dashboard" className="px-10 py-4 rounded-2xl bg-white/5 text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all">Return_to_Dashboard</Link>
             )}
           </div>
        </div>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4 md:p-8 relative overflow-hidden font-sans">
        {/* Dynamic Background Effect */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent-blue/5 rounded-full blur-[150px] opacity-30"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent-emerald/5 rounded-full blur-[150px] opacity-20"></div>
        </div>

        <nav className="w-full max-w-7xl flex justify-between items-center mb-10 md:mb-16 relative z-10 px-2 md:px-4 mt-2 md:mt-4">
          <div className="flex gap-4 md:gap-8 items-center overflow-x-auto scrollbar-hide">
            <Link href="/dashboard" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Terminal</Link>
            <Link href="/watchlist" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Watchlist</Link>
            <Link href="/portfolio" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Portfolio</Link>
            <Link href="/backtest" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Backtest</Link>
          </div>
          <div className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-blue hidden sm:block">Neural_Link_Active</div>
        </nav>
        
        <div className="w-full max-w-7xl relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 md:mb-12 border-b border-white/5 pb-8 md:pb-10 gap-8">
            <div>
              <div className="inline-block px-3 py-1 rounded-lg bg-white/5 text-[8px] md:text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mb-4">
                {stock.symbol} | Instrument_Core
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">
                {stock.company_name || stock.symbol}
              </h1>
              <p className="text-white/30 font-bold text-[10px] md:text-xs uppercase tracking-widest mt-4">NIFTY_F_O | Real-Time_Quant_Matrix</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-6 md:gap-10 w-full lg:w-auto">
              <div className="text-left md:text-right">
                <div className="text-[9px] md:text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2">Neural_Confidence</div>
                <div className="text-2xl md:text-3xl font-black text-accent-blue italic tracking-tighter">{Math.round(stock.combined_score * 10)}%</div>
              </div>
              <div className="h-12 md:h-16 w-[1px] bg-white/5 hidden sm:block"></div>
              <div className="text-left md:text-right flex-grow sm:flex-grow-0">
                <div className="text-[9px] md:text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2">Vector_Signal</div>
                <div className={`px-5 md:px-6 py-2 rounded-2xl ${stock.signal === 'BUY' ? 'bg-accent-emerald/10 border-accent-emerald/20 text-accent-emerald glow-emerald' : 'bg-accent-crimson/10 border-accent-crimson/20 text-accent-crimson glow-crimson'} border text-xs md:text-sm font-black uppercase tracking-widest`}>
                   {stock.signal}_SIGNAL
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
            {/* Primary Analysis Column */}
            <div className="lg:col-span-8 space-y-8 md:space-y-10">
              {/* Chart Visualization */}
              <div className="glass-card border-white/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 h-[350px] md:h-[500px] flex flex-col relative group overflow-hidden">
                 <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
                    <h3 className="text-[10px] md:text-xs font-black text-white/40 uppercase tracking-[0.3em]">Temporal_Vector_Graph</h3>
                    <div className="flex gap-2">
                       {['5M', '15M', '1H', '4H'].map(tf => (
                         <button key={tf} className={`px-2.5 py-1 rounded-lg text-[8px] md:text-[9px] font-black ${tf === '15M' ? 'bg-accent-blue text-white shadow-lg' : 'bg-white/5 text-white/30'}`}>{tf}</button>
                       ))}
                    </div>
                 </div>
                 <div className="flex-1 border border-white/5 border-dashed rounded-[1.5rem] md:rounded-[2rem] bg-black/20 flex items-center justify-center p-4">
                    <div ref={chartContainerRef} className="text-center">
                       <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-accent-blue border-t-transparent animate-spin mb-4 mx-auto"></div>
                       <p className="text-[8px] md:text-[10px] font-black text-white/20 uppercase tracking-widest">Hydrating_Chart_Data...</p>
                    </div>
                 </div>
              </div>
              
              {/* Reasoning Engine */}
              <div className="glass-card border-white/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 relative overflow-hidden group">
                <h2 className="text-[11px] md:text-sm font-black text-white uppercase tracking-[0.3em] mb-6 md:mb-8 border-b border-white/5 pb-6">AI_Ensemble_Factor_Analysis</h2>
                <div className="space-y-6 md:space-y-8">
                  <p className="text-white/60 text-xs md:text-sm font-bold leading-relaxed max-w-2xl px-2">
                    The cognitive engine has prioritized this instrument based on a multi-modal analysis of high-frequency liquidity and directional momentum. Current sentiment is {stock.sentiment_score > 0 ? 'Bullish' : 'Neutral'}.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                      {[
                        { title: 'Liquidity_Surge', detail: 'Current intraday volume is significantly above moving average benchmark.', icon: 'V' },
                        { title: 'Neural_Alignment', detail: `Ensemble modules showing ${((stock.combined_score/10)*100).toFixed(0)}% directional convergence for ${stock.symbol}.`, icon: 'N' },
                        { title: 'Price_Barrier', detail: `Current price ₹${stock.current_price} interacting with historic resistance levels.`, icon: 'P' },
                      ].map((factor) => (
                        <div key={factor.title} className="p-4 md:p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                           <div className="flex items-center gap-3 md:gap-4 mb-3">
                              <div className="w-8 h-8 rounded-lg bg-accent-blue/10 flex items-center justify-center text-[10px] md:text-xs font-black text-accent-blue">{factor.icon}</div>
                              <h4 className="text-[10px] md:text-[11px] font-black text-white uppercase tracking-wider">{factor.title}</h4>
                           </div>
                           <p className="text-[9px] md:text-[10px] font-bold text-white/30 leading-relaxed uppercase tracking-widest">{factor.detail}</p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Data Column */}
            <div className="lg:col-span-4 space-y-6 md:space-y-8">
              {/* Action Parameters */}
              <div className="glass-card border-accent-blue/20 bg-accent-blue/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-10">
                 <h3 className="text-[11px] md:text-xs font-black text-white uppercase tracking-[0.3em] mb-6 md:mb-8 flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent-blue glow-blue"></div>
                    Execution_Matrix
                 </h3>
                 <div className="space-y-6 md:space-y-8">
                   {[
                     { label: 'Optimum_Entry', value: `₹${stock.current_price}`, sub: 'MARKET_ORDER', color: 'text-white' },
                     { label: 'Yield_Target', value: `₹${stock.target_price}`, sub: 'BULL_OBJECTIVE', color: 'text-accent-emerald' },
                     { label: 'Risk_Mitigant', value: `₹${stock.stop_loss}`, sub: 'PROTECTION_WALL', color: 'text-accent-crimson' },
                   ].map((param) => (
                     <div key={param.label} className="flex justify-between items-center group/item">
                        <div>
                          <p className="text-[8px] md:text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">{param.label}</p>
                          <p className="text-[9px] md:text-[10px] font-black text-white/40 tracking-wider transition-all group-hover/item:text-white">{param.sub}</p>
                        </div>
                        <div className={`text-lg md:text-xl font-black italic tracking-tighter ${param.color}`}>{param.value}</div>
                     </div>
                   ))}
                   <div className="pt-6 md:pt-8 border-t border-white/5">
                      <div className="flex justify-between items-center">
                         <span className="text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-widest">Trade_ID</span>
                         <span className="text-[10px] md:text-xs font-black text-accent-blue tabular-nums">#NODE_{stock.id}</span>
                      </div>
                   </div>
                 </div>
              </div>

              {/* Sentiment Module */}
              {sentiment && (
                <div className="glass-card border-white/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-8">
                  <h3 className="text-[11px] md:text-xs font-black text-white uppercase tracking-[0.3em] mb-5 border-b border-white/5 pb-4">Sentiment_Analysis</h3>
                  
                  {/* Gauge */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                      sentiment.label === 'BULLISH' ? 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20' :
                      sentiment.label === 'BEARISH' ? 'bg-accent-crimson/10 text-accent-crimson border-accent-crimson/20' :
                      'bg-white/5 text-white/50 border-white/10'
                    }`}>{sentiment.label}</div>
                    <div className="text-2xl font-black italic tracking-tighter text-white">
                      {sentiment.average_score > 0 ? '+' : ''}{sentiment.average_score}
                    </div>
                  </div>

                  {/* Score Bar */}
                  <div className="w-full h-1.5 bg-white/5 rounded-full mb-5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        sentiment.average_score >= 0.2 ? 'bg-accent-emerald' :
                        sentiment.average_score <= -0.2 ? 'bg-accent-crimson' : 'bg-white/30'
                      }`}
                      style={{ width: `${Math.abs(sentiment.average_score) * 100}%`, marginLeft: sentiment.average_score < 0 ? 'auto' : 0 }}
                    />
                  </div>

                  {/* Headlines */}
                  <div className="space-y-2">
                    {sentiment.items.slice(0, 4).map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-all">
                        <span className={`shrink-0 mt-0.5 w-2 h-2 rounded-full ${
                          item.score >= 0.2 ? 'bg-accent-emerald' :
                          item.score <= -0.2 ? 'bg-accent-crimson' : 'bg-white/30'
                        }`} />
                        <div>
                          <p className="text-[9px] font-bold text-white/70 leading-snug">{item.headline}</p>
                          <p className="text-[8px] font-black text-white/20 uppercase tracking-widest mt-1">{item.source} · {item.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Grid */}
              <div className="glass-card border-white/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-10">
                 <h3 className="text-[11px] md:text-xs font-black text-white uppercase tracking-[0.3em] mb-6 md:mb-8 border-b border-white/5 pb-4 text-center">Neural_Telemetry</h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                   {[
                     { name: 'RSI_INTEGRAL', value: (parseFloat(stock.rsi) || 0).toFixed(1), trend: stock.rsi > 70 ? 'DOWN' : 'UP' },
                     { name: 'MACD_VECTOR', value: stock.macd > 0 ? 'BULLISH' : 'BEARISH', trend: 'STABLE' },
                     { name: 'SIGNAL_STRENGTH', value: Math.round(stock.combined_score * 10) / 10, trend: 'UP' },
                     { name: 'SENTIMENT_X', value: stock.sentiment_score.toFixed(2), trend: 'UP' },
                   ].map((tech) => (
                     <div key={tech.name} className="flex justify-between items-center px-4 py-3 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-[8px] md:text-[9px] font-black text-white/30 uppercase tracking-widest">{tech.name}</span>
                        <span className={`text-[9px] md:text-[10px] font-black tracking-tighter ${tech.trend === 'UP' ? 'text-accent-emerald' : tech.trend === 'DOWN' ? 'text-accent-crimson' : 'text-accent-blue'}`}>{tech.value}</span>
                     </div>
                   ))}
                 </div>
              </div>
            </div>
          </div>
        </div>
        
        <p className="mt-16 md:mt-20 text-[8px] md:text-[10px] font-black text-white/5 uppercase tracking-[1em] mb-8 pb-10">End_of_Analysis_Segment</p>
      </div>
    </AuthGuard>
  );
}
