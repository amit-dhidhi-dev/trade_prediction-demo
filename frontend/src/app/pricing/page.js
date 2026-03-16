'use client';
import Link from 'next/link';
import Script from 'next/script';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import StatusToast from '@/app/components/StatusToast';
import AccessGrantedModal from '@/app/components/AccessGrantedModal';

export default function PricingPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: 'info' });
  const [successModal, setSuccessModal] = useState({ isOpen: false, planType: '' });
  const router = useRouter();

  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
  };

  const handlePayment = async (planType) => {
    setIsProcessing(true);
    
    try {
      const token = localStorage.getItem('tradeiq_token');
      const storedUser = JSON.parse(localStorage.getItem('tradeiq_user') || '{}');

      if (!token || !storedUser.id) {
        showToast("AUTH_REQUIRED: Please sign in to activate this node.", "error");
        setIsProcessing(false);
        router.push('/login');
        return;
      }

      const { data: orderData } = await axios.post('http://localhost:8000/api/subscriptions/create-order', {
        user_id: String(storedUser.id),
        plan_type: planType
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const verifyPayment = async (paymentData) => {
        try {
          const token = localStorage.getItem('tradeiq_token');
          const { data: verifyRes } = await axios.post('http://localhost:8000/api/subscriptions/verify-payment', {
            razorpay_order_id: paymentData.razorpay_order_id,
            razorpay_payment_id: paymentData.razorpay_payment_id,
            razorpay_signature: paymentData.razorpay_signature,
            plan_type: planType
          }, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (verifyRes.status === 'success') {
            const updatedUser = { ...storedUser, plan: planType };
            localStorage.setItem('tradeiq_user', JSON.stringify(updatedUser));
            setIsProcessing(false);
            setSuccessModal({ isOpen: true, planType });
          } else {
            showToast("PAYMENT_VERIFICATION_FAILED: Database update rejected.", "error");
            setIsProcessing(false);
          }
        } catch (error) {
          console.error("Verification Error:", error);
          showToast("SYSTEM_SYNC_ERROR: Failed to update node authorization.", "error");
          setIsProcessing(false);
        }
      };

      if (!orderData.key_id || orderData.key_id === "rzp_test_mock_key_12345") {
        await verifyPayment({
          razorpay_order_id: orderData.id,
          razorpay_payment_id: "pay_mock_" + Date.now(),
          razorpay_signature: "sig_mock_" + Date.now()
        });
        return;
      }

      if (!window.Razorpay) {
        showToast("COMM_LINK_ERROR: Razorpay SDK not found. Retrying...", "error");
        setIsProcessing(false);
        return;
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "TradeIQ Systems",
        description: `${planType} Subscription Activation`,
        order_id: orderData.id,
        handler: async function (response) {
          await verifyPayment(response);
        },
        prefill: {
          name: storedUser.name || "Operator",
          email: storedUser.email || "trader@network.com",
        },
        theme: {
          color: "#2563eb"
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          }
        }
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response){
        showToast(`AUTH_FAILED: ${response.error.description}`, "error");
        setIsProcessing(false);
      });
      rzp1.open();
    } catch (error) {
      console.error("Payment Error:", error);
      showToast("SYSTEM_CRITICAL: Connection to financial gateway failed.", "error");
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex flex-col items-center font-sans">
      <StatusToast 
        message={notification.message} 
        type={notification.type} 
        onClear={() => setNotification({ message: '', type: 'info' })} 
      />
      
      <AccessGrantedModal 
        isOpen={successModal.isOpen} 
        planType={successModal.planType} 
        onConfirm={() => {
          setSuccessModal({ isOpen: false, planType: '' });
          router.push('/dashboard');
        }} 
      />

      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent-blue/5 rounded-full blur-[150px] opacity-30"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-emerald/5 rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute top-[30%] left-[50%] w-[50%] h-[50%] bg-white/2 rounded-full blur-[100px] opacity-10"></div>
      </div>

      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
      />
      
      <nav className="w-full max-w-7xl flex justify-between items-center mb-10 md:mb-16 relative z-10 px-2 md:px-4 mt-2 md:mt-4">
        <div className="flex gap-4 md:gap-8 items-center overflow-x-auto scrollbar-hide">
          <Link href="/dashboard" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Terminal</Link>
          <Link href="/watchlist" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Watchlist</Link>
          <Link href="/portfolio" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">Portfolio</Link>
          <Link href="/history" className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-accent-blue transition-all whitespace-nowrap">History</Link>
        </div>
        <div className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-accent-blue hidden sm:block">Financial_Node_Active</div>
      </nav>
      
      <div className="text-center max-w-4xl mb-12 md:mb-20 relative z-10 px-4">
        <div className="inline-block px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-[9px] md:text-[10px] font-black text-accent-blue uppercase tracking-[0.4em] mb-6">
           Capital_Allocation
        </div>
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tighter uppercase italic mb-6 leading-[0.8] md:leading-[0.9]">
          Upgrade_Your_Decision <br /><span className="text-accent-blue drop-shadow-glow">Intelligence</span>
        </h1>
        <p className="text-white/40 text-[10px] md:text-sm font-bold uppercase tracking-widest leading-relaxed max-w-2xl mx-auto">
          Choose your operational tier. From essential data access to elite institutional-grade intelligence vectors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-7xl w-full relative z-10 items-stretch px-2 pb-20">
        {[
          {
            name: 'Lite_Operator',
            price: '999',
            type: 'Lite',
            desc: 'QUANT_CORE_ESSENTIALS',
            features: [
              { label: 'Top_10 Daily Projections', checked: true },
              { label: 'Real-time Signal Stream', checked: true },
              { label: 'Standard Factor Logic', checked: true },
              { label: 'Historical Audits', checked: false },
            ],
            color: 'white',
            accent: 'white/10'
          },
          {
            name: 'Pro_Trader',
            price: '2,999',
            type: 'Pro',
            desc: 'FULL_ENSEMBLE_SUITE',
            features: [
              { label: 'Advanced Universe (Top 30)', checked: true },
              { label: 'All Signal Parameters', checked: true },
              { label: 'Neural Backtesting Suite', checked: true },
              { label: 'Priority Support Link', checked: true },
            ],
            color: 'accent-blue',
            accent: 'accent-blue',
            popular: true
          },
          {
            name: 'Elite_Institutional',
            price: '9,999',
            type: 'Elite',
            desc: 'UNRESTRICTED_ALPHA_STREAM',
            features: [
              { label: 'Top 50 Alpha Nodes', checked: true },
              { label: 'Direct Model API Docs', checked: true },
              { label: 'Custom Parameter Tuning', checked: true },
              { label: 'Institutional Priority', checked: true },
            ],
            color: 'accent-emerald',
            accent: 'accent-emerald'
          }
        ].map((plan) => (
          <div 
            key={plan.type} 
            className={`flex flex-col glass-card p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] transition-all duration-500 relative group border-white/5 ${
              plan.popular ? 'border-accent-blue/30 bg-accent-blue/5 shadow-2xl shadow-accent-blue/10 transform lg:-translate-y-6' : 'hover:bg-white/5'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-accent-blue text-white px-6 py-2 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] shadow-lg glow-blue whitespace-nowrap">
                Recommended_Tier
              </div>
            )}
            
            <div className="mb-8 md:mb-10 text-center md:text-left">
              <h2 className={`text-[10px] font-black uppercase tracking-[0.3em] mb-3 md:mb-4 ${plan.color === 'white' ? 'text-white/40' : `text-${plan.color}`}`}>
                {plan.name}
              </h2>
              <div className="text-4xl md:text-5xl font-black text-white italic tracking-tighter flex items-baseline justify-center md:justify-start gap-2 leading-none">
                 ₹{plan.price} 
                 <span className="text-xs md:text-sm text-white/30 font-bold tracking-normal uppercase not-italic">/ mo</span>
              </div>
              <div className={`text-[8px] md:text-[9px] font-bold uppercase tracking-widest mt-3 ${plan.color === 'white' ? 'text-white/10' : `text-${plan.color}/30`}`}>
                {plan.desc}
              </div>
            </div>
            
            <ul className="space-y-4 md:space-y-5 mb-10 md:mb-12 flex-1 px-1">
              {plan.features.map((feature) => (
                <li key={feature.label} className={`flex items-center gap-3 text-[10px] md:text-[11px] font-bold uppercase tracking-wider ${feature.checked ? 'text-white/70' : 'text-white/10'}`}>
                  <div className={`w-1 md:w-1.5 h-1 md:h-1.5 rounded-full ${feature.checked ? `bg-${plan.accent}` : 'bg-white/5'}`}></div>
                  {feature.label}
                </li>
              ))}
            </ul>
            
            <button 
              onClick={() => handlePayment(plan.type)} 
              disabled={isProcessing || !razorpayLoaded}
              className={`w-full py-4 md:py-5 rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] transition-all flex justify-center items-center shadow-lg relative overflow-hidden group/btn ${
                !razorpayLoaded 
                  ? "bg-white/5 text-white/20 cursor-not-allowed" 
                  : plan.color === 'white' 
                    ? "bg-white/10 text-white hover:bg-white/20" 
                    : `bg-${plan.accent} text-white hover:opacity-90 glow-${plan.color.split('-')[1] || plan.color}`
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover/btn:animate-shimmer"></div>
              <span className="relative z-10 italic">
                {isProcessing ? "INITIALIZING..." : !razorpayLoaded ? "WAITING..." : "Activate_Node"}
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 md:mt-16 text-[8px] md:text-[10px] font-black text-white/5 uppercase tracking-[1em] relative z-10 pb-10">
        Financial_Security_Gate_14_Active
      </div>
    </div>
  );
}
