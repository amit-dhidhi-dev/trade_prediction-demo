import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-accent-blue/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-blue/20 rounded-full blur-[120px] animate-float opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-emerald/10 rounded-full blur-[120px] animate-float opacity-30" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/60 border-b border-white/5">
        <div className="container mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-accent-blue flex items-center justify-center font-black text-white shadow-lg glow-blue transform hover:rotate-12 transition-transform cursor-pointer">
               IQ
            </div>
            <span className="text-lg md:text-xl font-black tracking-tighter uppercase italic text-white leading-none">TradeIQ</span>
          </div>
          
          <nav className="hidden lg:flex gap-10 text-[11px] font-black uppercase tracking-[0.3em] text-white/60">
            <a href="#features" className="hover:text-accent-blue transition-all">Technology</a>
            <a href="#performance" className="hover:text-accent-blue transition-all">Performance</a>
            <a href="/pricing" className="hover:text-accent-blue transition-all">Capital</a>
          </nav>

          <div className="flex items-center gap-3 md:gap-6">
            <Link href="/login" className="text-[10px] font-black uppercase tracking-wider text-white/70 hover:text-white transition-colors">
              Access
            </Link>
            <Link href="/register" className="group relative px-4 md:px-6 py-2 md:py-2.5 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-accent-blue transition-transform group-hover:scale-110"></div>
              <span className="relative text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white">Join_the_Elite</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 lg:pt-40 lg:pb-48">
        <div className="container mx-auto px-4 md:px-6 text-center max-w-5xl relative z-10">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full glass-card text-accent-blue text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-8 md:mb-10 glow-blue">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-blue opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-blue"></span>
            </span>
            Neural Universe v4.2 Active
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter mb-6 md:mb-8 leading-[0.9] text-white uppercase italic">
            QUANTUM <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-accent-blue to-accent-emerald drop-shadow-[0_0_30px_rgba(var(--accent-color),0.3)]">FLOW_SYSTEM</span>
          </h1>
          
          <p className="text-sm md:text-xl text-white/70 mb-10 md:mb-12 max-w-2xl mx-auto font-bold leading-relaxed uppercase tracking-widest px-4">
            Institutional-grade ensemble ML models projecting intraday liquidity surges. 
            Identify setups across the NIFTY universe before they trigger.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6">
            <Link href="/register" className="w-full sm:w-auto px-10 py-5 rounded-2xl bg-white text-background font-black text-xs md:text-lg uppercase tracking-widest transition-all hover:shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:-translate-y-1">
              Initialize Analysis
            </Link>
            <a href="#features" className="w-full sm:w-auto px-10 py-5 rounded-2xl glass-card text-white font-black text-xs md:text-lg uppercase tracking-widest hover:bg-white/5 transition-all">
              View Technology
            </a>
          </div>
        </div>
        
        {/* Abstract Data Visualizer Mockup */}
        <div id="performance" className="container mx-auto mt-16 md:mt-24 px-4 md:px-6 relative z-10 flex justify-center">
          <div className="w-full max-w-6xl p-px rounded-[2rem] bg-gradient-to-b from-white/10 to-transparent shadow-2xl overflow-hidden">
            <div className="rounded-[2rem] bg-[#050b18]/80 backdrop-blur-3xl p-4 md:p-10 border border-white/5 relative">
              <div className="absolute top-0 right-0 p-8 flex gap-4 opacity-10 hidden md:flex">
                <div className="w-40 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-accent-blue animate-pulse"></div>
                </div>
              </div>
              
              <div className="grid lg:grid-cols-12 gap-6 md:gap-10">
                <div className="lg:col-span-8 space-y-6 md:space-y-8">
                  <div className="h-[250px] md:h-[400px] w-full glass-card rounded-[2rem] relative overflow-hidden group">
                     <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:20px_20px]"></div>
                     <div className="absolute inset-0 flex items-center justify-center p-4 md:p-0">
                        <svg className="w-full h-1/2 overflow-visible opacity-50" viewBox="0 0 1000 200">
                           <path d="M0,150 Q250,50 500,150 T1000,50" fill="none" stroke="currentColor" strokeWidth="3" className="text-accent-blue" />
                           <path d="M0,180 Q250,80 500,180 T1000,80" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent-emerald opacity-50" />
                        </svg>
                     </div>
                     <div className="absolute top-4 left-4 md:top-6 md:left-6 p-3 md:p-4 glass-card rounded-xl text-[8px] md:text-xs font-black text-accent-blue uppercase tracking-widest">SYSTEM_CONFIDENCE: 94.2%</div>
                  </div>
                </div>
                <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="p-4 md:p-5 rounded-2xl glass-card border-white/5 flex items-center justify-between group hover:border-accent-blue/30 transition-all cursor-pointer">
                      <div className="flex items-center gap-3 md:gap-4">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-white/5 flex items-center justify-center font-black text-[9px] md:text-[10px] text-accent-blue uppercase">STK</div>
                        <div>
                          <div className="text-xs md:text-sm font-black text-white italic tracking-tighter">SYMBOL_{i}.NS</div>
                          <div className="text-[8px] md:text-[9px] font-bold text-white/50 uppercase tracking-widest">Sector_Nifty</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs md:text-sm font-black text-accent-emerald italic">+2.45%</div>
                        <div className="text-[8px] md:text-[9px] font-black text-white/50 uppercase">POSITION_LONG</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section id="features" className="py-20 md:py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
           <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between mb-16 md:mb-20 gap-8 text-center lg:text-left">
              <div className="max-w-xl">
                <div className="text-[10px] font-black text-accent-blue uppercase tracking-[0.4em] mb-4">Core_Architecture</div>
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6 uppercase tracking-tighter italic leading-none">Mathematical <br />Superiority</h2>
                <p className="text-sm md:text-lg text-white/70 font-bold uppercase tracking-widest leading-relaxed">We don't use indicators. We solve for volatility using temporal logic and chaotic system mapping.</p>
              </div>
              <div className="text-[60px] md:text-[100px] font-black text-white/5 leading-none select-none hidden sm:block uppercase italic">ALGO_V4</div>
           </div>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[
                { id: '01', title: 'Neural Ensemble', color: 'accent-blue', desc: 'Synchronized XGBoost and LSTM architectures cross-validating signals in real-time to eliminate noise.' },
                { id: '02', title: 'NIFTY Matrix', color: 'accent-emerald', desc: 'Proprietary ranking algorithm scoring stocks across 42 dimensions including sector flow and volume entropy.' },
                { id: '03', title: 'Risk Isolation', color: 'white', desc: 'Automated ATR-based position sizing and dynamic stop-loss triggers designed to protect capital.' }
              ].map((feat) => (
                <div key={feat.id} className="group p-8 md:p-10 rounded-[2.5rem] glass-card hover:bg-white/5 transition-all duration-500 relative">
                   <div className={`w-12 h-12 md:w-14 md:h-14 bg-${feat.color}/10 text-${feat.color === 'white' ? 'white/60' : feat.color} rounded-2xl flex items-center justify-center mb-8 md:mb-10 text-xl md:text-2xl font-black border border-${feat.color}/20`}>{feat.id}</div>
                   <h3 className="text-xl md:text-2xl font-black mb-4 text-white uppercase tracking-tighter italic">{feat.title}</h3>
                   <p className="text-[10px] md:text-xs font-bold text-white/60 leading-relaxed uppercase tracking-widest">{feat.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* CTA Footer */}
      <footer id="pricing" className="py-16 md:py-24 border-t border-white/5 relative">
        <div className="container mx-auto px-4 md:px-6 text-center">
           <div className="max-w-4xl mx-auto backdrop-blur-3xl p-10 md:p-20 rounded-[3rem] md:rounded-[4rem] border border-white/5 glass-card relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 to-transparent -z-10"></div>
             <h2 className="text-3xl md:text-6xl font-black text-white mb-8 md:mb-12 leading-tight uppercase italic tracking-tighter">READY TO DECODE THE <span className="text-accent-blue">ALPHA?</span></h2>
             <Link href="/register" className="inline-block px-10 md:px-14 py-4 md:py-6 rounded-2xl bg-accent-blue text-white font-black text-sm md:text-xl uppercase tracking-widest hover:shadow-[0_0_50px_rgba(var(--accent-color),0.4)] transition-all transform hover:-translate-y-1">
               Open Your Terminal
             </Link>
             <p className="mt-8 md:mt-12 text-white/50 text-[8px] md:text-[10px] font-black uppercase tracking-[0.4em]">Institutional Grade Tools for All Operators</p>
           </div>
           
           <div className="mt-16 md:mt-24 pt-8 md:pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-3 opacity-30">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-black text-[10px]">IQ</div>
                <span className="text-xs font-black uppercase tracking-widest text-white">TradeIQ Systems</span>
              </div>
              <p className="text-[8px] font-black text-white/10 uppercase tracking-[0.2em] max-w-sm text-center md:text-right leading-loose">
                © 2026 Engineered in Mumbai. For informational purposes only. Trading derivatives involves significant risk of capital loss.
              </p>
           </div>
        </div>
      </footer>

    </div>
  );
}

