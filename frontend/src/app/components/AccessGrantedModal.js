'use client';
import Link from 'next/link';

const AccessGrantedModal = ({ isOpen, planType, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
      <div className="glass-card w-full max-w-xl border-accent-emerald/30 bg-black/90 rounded-[2.5rem] md:rounded-[3.5rem] p-10 md:p-16 relative overflow-hidden text-center shadow-[0_0_100px_rgba(var(--accent-emerald-rgb),0.1)]">
        {/* Success Background Decor */}
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-accent-emerald/10 rounded-full blur-[100px]"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full border-4 border-accent-emerald/20 border-t-accent-emerald animate-spin-slow mb-10 flex items-center justify-center relative shadow-[0_0_40px_rgba(16,185,129,0.2)]">
            <div className="text-accent-emerald text-4xl">✓</div>
          </div>
          
          <div className="inline-block px-4 py-1.5 rounded-full bg-accent-emerald/10 border border-accent-emerald/20 text-[10px] font-black text-accent-emerald uppercase tracking-[0.4em] mb-6">
             Authentication_Verified
          </div>
          
          <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tighter uppercase mb-6 leading-none">
            Node_Access <br /><span className="text-accent-emerald drop-shadow-glow">Granted</span>
          </h2>
          
          <p className="text-white/40 text-[10px] md:text-sm font-bold uppercase tracking-widest leading-relaxed max-w-md mb-12">
            The {planType}_Intelligence network has been fully synchronized with your terminal. Deployment protocols are active.
          </p>
          
          <button 
            onClick={onConfirm}
            className="w-full py-5 rounded-2xl bg-accent-emerald text-white text-[11px] font-black uppercase tracking-[0.4em] hover:opacity-90 transition-all shadow-lg glow-emerald italic"
          >
            Enter_Terminal_Secure
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessGrantedModal;
