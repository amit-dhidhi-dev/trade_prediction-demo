'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthGuard({ children }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('tradeiq_token');
    const user = JSON.parse(localStorage.getItem('tradeiq_user') || '{}');
    
    if (!token) {
      router.push('/login');
    } else if (user.plan === 'Free') {
      router.push('/pricing');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Simple Background Elements */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-accent-blue/5 rounded-full blur-[120px]"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-2 border-accent-blue/20 border-t-accent-blue animate-spin mb-6 shadow-[0_0_20px_rgba(var(--accent-color),0.2)]"></div>
          <div className="flex flex-col items-center gap-2">
            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.5em] animate-pulse">Verifying_Cipher...</h3>
            <p className="text-[8px] font-bold text-white/20 uppercase tracking-[0.3em]">Establishing_Secure_Link</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
