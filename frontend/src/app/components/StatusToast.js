'use client';
import { useState, useEffect } from 'react';

const StatusToast = ({ message, type = 'info', onClear }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClear, 500); // Wait for fade out
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message, onClear]);

  if (!message && !isVisible) return null;

  const colors = {
    success: 'border-accent-emerald/20 bg-accent-emerald/5 text-accent-emerald shadow-accent-emerald/10',
    error: 'border-accent-crimson/20 bg-accent-crimson/5 text-accent-crimson shadow-accent-crimson/10',
    info: 'border-accent-blue/20 bg-accent-blue/5 text-accent-blue shadow-accent-blue/10',
  };

  return (
    <div className={`fixed bottom-10 right-10 z-[100] transition-all duration-500 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
      <div className={`glass-card ${colors[type] || colors.info} border px-8 py-5 rounded-2xl flex items-center gap-4 min-w-[320px] shadow-2xl backdrop-blur-xl`}>
        <div className="w-2 h-2 rounded-full bg-current animate-pulse"></div>
        <div className="flex-1">
          <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Status_Broadcast</div>
          <div className="text-[11px] font-bold uppercase tracking-widest leading-relaxed italic">{message}</div>
        </div>
        <button onClick={() => { setIsVisible(false); setTimeout(onClear, 500); }} className="text-white/20 hover:text-white transition-colors p-2">
          ✕
        </button>
      </div>
    </div>
  );
};

export default StatusToast;
