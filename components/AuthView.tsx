
import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Lock, Mail, User, Fingerprint, Loader2, Zap, ArrowRight, ShieldAlert, Key, Eye, Scan, ShieldHalf, LockKeyhole } from 'lucide-react';
import { UserSession } from '../types';

interface AuthViewProps {
  onLogin: (session: UserSession) => void;
  theme?: 'dark' | 'light';
}

type AuthStep = 'identity' | 'biometric' | 'mfa';
type AuthMode = 'login' | 'signup';

const AuthView: React.FC<AuthViewProps> = ({ onLogin, theme = 'dark' }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [step, setStep] = useState<AuthStep>('identity');
  const [isLoading, setIsLoading] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    mfaCode: ''
  });

  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize camera for simulated biometric scan
  useEffect(() => {
    if (step === 'biometric') {
      const startCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.warn("Camera access denied - falling back to neural simulation.");
        }
      };
      startCamera();

      // Simulate scan progress
      let interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setStep('mfa'), 800);
            return 100;
          }
          return prev + 2;
        });
      }, 50);

      return () => {
        clearInterval(interval);
        if (videoRef.current?.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
        }
      };
    }
  }, [step]);

  const handleIdentitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate server handshake
    setTimeout(() => {
      setIsLoading(false);
      setStep('biometric');
    }, 1500);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      const mockSession: UserSession = {
        id: `SENTINEL-${Math.floor(Math.random() * 10000)}-X`,
        username: formData.username || 'Operative_Alpha',
        email: formData.email || 'alpha@sentinel.ai',
        role: 'Advanced SOC Analyst',
        clearance: 'L-4',
        token: `ey_quant_${Math.random().toString(36).substr(2)}`
      };
      onLogin(mockSession);
    }, 2000);
  };

  const cardBg = theme === 'dark' ? 'bg-[#020617]/90 border-slate-800 shadow-indigo-500/10' : 'bg-white/95 border-slate-200';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617] p-4 overflow-hidden">
      {/* Dynamic Security Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.1)_0%,transparent_70%)] animate-pulse" />
        <div className="flex flex-wrap gap-4 p-4 text-[8px] font-mono text-indigo-500/30 whitespace-nowrap leading-none select-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div key={i}>CRYPTO_NODE_{i}_UPTIME_STATUS: [STABLE] :: HASH_VERIFIED_{Math.random().toString(16).substr(2, 8)}</div>
          ))}
        </div>
      </div>

      <div className={`w-full max-w-md p-10 rounded-[3rem] border-2 shadow-2xl relative z-10 animate-in zoom-in-95 duration-700 backdrop-blur-3xl ${cardBg}`}>
        
        {/* Step Indicator */}
        <div className="flex justify-center gap-3 mb-10">
          {(['identity', 'biometric', 'mfa'] as AuthStep[]).map((s) => (
            <div 
              key={s} 
              className={`h-1.5 rounded-full transition-all duration-500 ${
                step === s ? 'w-10 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'w-4 bg-slate-800'
              }`} 
            />
          ))}
        </div>

        {step === 'identity' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-600/30 relative group">
                <LockKeyhole className="text-white w-8 h-8" />
                <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-110 rounded-2xl transition-transform" />
              </div>
              <h2 className="text-3xl font-black tracking-tighter text-white uppercase italic">
                {mode === 'login' ? 'Access' : 'Registry'} <span className="text-indigo-500">Ingress</span>
              </h2>
              <p className="text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase mt-2">Protocol: Neural_Bridge_Secure</p>
            </div>

            <form onSubmit={handleIdentitySubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 transition-colors group-focus-within:text-indigo-500" />
                  <input 
                    required
                    type="email"
                    placeholder="SECURE_EMAIL"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all placeholder:text-slate-700"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              )}
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 transition-colors group-focus-within:text-indigo-500" />
                <input 
                  required
                  type="text"
                  placeholder="IDENT_HANDLE"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all placeholder:text-slate-700"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 transition-colors group-focus-within:text-indigo-500" />
                <input 
                  required
                  type="password"
                  placeholder="CRYPT_PHRASE"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all placeholder:text-slate-700"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20 transition-all active:scale-95 uppercase tracking-[0.2em] text-xs mt-6 group"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    INITIATING_GATEWAY...
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'BEGIN_SESSION' : 'REGISTER_NODE'}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-800/50 flex flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {mode === 'login' ? "New Operative?" : "Known Agent?"}
                </p>
                <button 
                  onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                  className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest underline decoration-indigo-500/30 underline-offset-4"
                >
                  {mode === 'login' ? 'CREATE_ID' : 'INGRESS_LOGIN'}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'biometric' && (
          <div className="animate-in fade-in zoom-in-95 duration-700 flex flex-col items-center text-center">
            <div className="relative w-48 h-48 mb-8">
               <div className="absolute inset-0 border-2 border-indigo-500/30 rounded-full animate-ping opacity-20" />
               <div className="absolute inset-0 border border-indigo-500 rounded-full flex items-center justify-center overflow-hidden bg-slate-950">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover grayscale opacity-60"
                  />
                  {/* Scanning Overlay */}
                  <div 
                    className="absolute inset-x-0 h-0.5 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,1)] z-10" 
                    style={{ top: `${scanProgress}%` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
               </div>
               <div className="absolute -top-4 -left-4 p-3 bg-slate-900 border border-indigo-500/50 rounded-2xl text-indigo-400">
                  <Scan className="w-6 h-6 animate-pulse" />
               </div>
            </div>
            <h3 className="text-xl font-black text-white uppercase tracking-tighter">Biometric Scan</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mt-2 mb-8">Verification: Neural_Signature_Check</p>
            
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
               <div 
                className="h-full bg-indigo-500 transition-all duration-300" 
                style={{ width: `${scanProgress}%` }}
               />
            </div>
            <p className="mt-4 font-mono text-[10px] text-indigo-400/80 uppercase">
              {scanProgress < 100 ? `PROCESSSING_MAPPING_${scanProgress}%` : 'IDENTITY_RESOLVED'}
            </p>
          </div>
        )}

        {step === 'mfa' && (
          <div className="animate-in fade-in slide-in-from-right-8 duration-700">
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-500/10">
                <ShieldCheck className="text-amber-500 w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Quantum <span className="text-amber-500">MFA</span></h2>
              <p className="text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase mt-2">Final Access Validation</p>
            </div>

            <form onSubmit={handleFinalSubmit} className="space-y-6">
               <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-3xl flex items-start gap-4">
                  <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-1" />
                  <p className="text-[11px] font-medium text-amber-500/80 leading-relaxed uppercase">
                    Agent identity resolves. Input the temporary neural-token generated on your primary console.
                  </p>
               </div>

               <div className="relative group">
                <Key className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
                <input 
                  required
                  type="text"
                  maxLength={6}
                  placeholder="######"
                  autoFocus
                  className="w-full bg-slate-950/80 border border-amber-500/30 rounded-3xl pl-16 pr-6 py-6 text-3xl font-mono text-center tracking-[0.6em] text-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition-all placeholder:text-slate-900"
                  value={formData.mfaCode}
                  onChange={(e) => setFormData({...formData, mfaCode: e.target.value.replace(/\D/g, '')})}
                />
              </div>

              <button 
                type="submit"
                disabled={isLoading || formData.mfaCode.length < 6}
                className="w-full bg-amber-600 hover:bg-amber-500 disabled:bg-slate-900 text-white font-black py-5 rounded-3xl flex items-center justify-center gap-3 shadow-xl shadow-amber-600/20 transition-all active:scale-95 uppercase tracking-[0.2em] text-xs"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    SECURE_HANDSHAKE...
                  </>
                ) : (
                  <>
                    VALIDATE_AND_ENTER
                    <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>

              <button 
                type="button"
                onClick={() => setStep('identity')}
                className="w-full text-[10px] font-black text-slate-600 hover:text-slate-400 uppercase tracking-widest transition-colors"
              >
                ABORT_SEQUENCE
              </button>
            </form>
          </div>
        )}

        <div className="absolute top-4 right-6 flex items-center gap-2 opacity-30">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Link: Stable</span>
        </div>
      </div>
      
      {/* Encryption Overlay Info */}
      <div className="fixed bottom-8 left-8 hidden md:flex items-center gap-4 opacity-40">
        <ShieldHalf className="w-5 h-5 text-indigo-500" />
        <div className="text-[10px] font-mono leading-none">
          <p className="text-white uppercase font-black">ENCRYPTION: AES-4096-Q</p>
          <p className="text-slate-500 mt-1 uppercase tracking-tighter">SECURE_TUNNEL_NODE: S-7721</p>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
