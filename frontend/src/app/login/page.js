'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:8000/api/auth/login', {
        email,
        password
      });
      
      const { access_token, user_email, user_id, plan } = response.data;
      
      // Store token and user info
      localStorage.setItem('tradeiq_token', access_token);
      localStorage.setItem('tradeiq_user', JSON.stringify({ email: user_email, id: user_id, plan }));
      
      router.push('/dashboard');
    } catch (err) {
      console.error('Login failed:', err);
      const detail = err.response?.data?.detail;
      setError(detail || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 md:p-6 text-foreground font-sans relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-blue/10 rounded-full blur-[120px] animate-float opacity-30"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-emerald/5 rounded-full blur-[120px] animate-float opacity-20" style={{ animationDelay: '2s' }}></div>
      </div>

      <Link href="/" className="mb-8 md:mb-12 group flex items-center gap-2 md:gap-3 transition-all relative z-10">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-accent-blue flex items-center justify-center text-white font-black shadow-lg glow-blue group-hover:rotate-12 transition-transform cursor-pointer">
          IQ
        </div>
        <span className="text-lg md:text-xl font-black tracking-tighter uppercase italic text-white">TradeIQ</span>
      </Link>

      <div className="w-full max-w-md glass-card p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] relative z-10 border-white/5 shadow-2xl">
        <div className="mb-8 md:mb-10">
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase mb-2 italic">Authenticate</h1>
          <p className="text-white/40 text-[9px] md:text-xs font-bold uppercase tracking-widest leading-none">Access Quant Terminal Dashboard</p>
        </div>

        {error && (
          <div className="bg-accent-crimson/10 border border-accent-crimson/20 text-accent-crimson px-4 py-3 rounded-xl text-[10px] md:text-xs font-bold mb-6 md:mb-8 animate-pulse">
            ID_MISMATCH: {error.toUpperCase()}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 md:space-y-6">
          <div>
            <label className="block text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 md:mb-3 ml-1">Operator ID (Email)</label>
            <input 
              type="email" 
              required
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 md:px-5 md:py-4 text-white focus:outline-none focus:border-accent-blue/50 focus:bg-white/10 transition-all placeholder-white/20 text-sm font-bold uppercase tracking-wider"
              placeholder="trader_id@network.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[9px] md:text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-2 md:mb-3 ml-1">Secure Keyphrase</label>
            <input 
              type="password" 
              required
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 md:px-5 md:py-4 text-white focus:outline-none focus:border-accent-blue/50 focus:bg-white/10 transition-all placeholder-white/20 text-sm font-bold uppercase tracking-wider"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full group mt-2 md:mt-4 relative bg-accent-blue hover:opacity-90 text-white font-black py-4 rounded-2xl transition-all shadow-lg glow-blue active:scale-[0.98] disabled:opacity-50 flex justify-center items-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
            <span className="relative uppercase tracking-widest text-xs font-black italic">Initialize Session</span>
            {isLoading && (
              <svg className="animate-spin ml-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
          </button>
        </form>

        <div className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-white/5 text-center">
          <p className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-widest">
            New Operator? <Link href="/register" className="text-accent-blue hover:text-white transition-colors ml-1 underline decoration-accent-blue/30 underline-offset-4">Register Vector</Link>
          </p>
        </div>
      </div>
      
      <p className="mt-10 text-[8px] md:text-[10px] font-black text-white/10 uppercase tracking-[0.5em] text-center">Global_Cloud_Infrastructure_Active</p>
    </div>
  );
}
