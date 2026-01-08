
import React from 'react';
import { User, Shield, Key, History, LogOut, ArrowLeft, Terminal, BadgeCheck, Globe, Activity, Zap, Fingerprint, Scan, ShieldCheck } from 'lucide-react';
import { UserSession } from '../types';

interface ProfileViewProps {
  user: UserSession;
  onLogout: () => void;
  onBack: () => void;
  theme?: 'dark' | 'light';
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onLogout, onBack, theme = 'dark' }) => {
  const panelBg = theme === 'dark' ? 'bg-[#0f172a]/60 border-slate-800 shadow-2xl' : 'bg-white border-slate-200 shadow-xl';

  const stats = [
    { label: 'Session Integrity', value: '99.9%', icon: Activity, color: 'text-emerald-500' },
    { label: 'Neural Link Status', value: 'Synchronized', icon: Zap, color: 'text-indigo-400' },
    { label: 'Signal Encryption', value: 'AES-4096-Q', icon: ShieldCheck, color: 'text-amber-500' },
  ];

  const actions = [
    { label: 'Neural Biometric Scan Verified', time: '12m ago', type: 'security' },
    { label: 'Identity Tunnel Established', time: '14m ago', type: 'system' },
    { label: 'Quantum MFA Code Validated', time: '15m ago', type: 'security' },
    { label: 'Forensic Workspace Initialized', time: '16m ago', type: 'user' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="p-3 bg-slate-900 border border-slate-800 rounded-2xl hover:bg-slate-800 transition-all text-slate-400 hover:text-white flex items-center gap-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs font-black uppercase tracking-widest">Back to Dashboard</span>
        </button>
        <button 
          onClick={onLogout}
          className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl hover:bg-rose-500/20 transition-all text-rose-500 flex items-center gap-3 group"
        >
          <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-xs font-black uppercase tracking-widest">Terminate Session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Basic Info */}
        <div className={`${panelBg} border p-8 rounded-[3rem] flex flex-col items-center text-center backdrop-blur-md`}>
           <div className="relative mb-8">
              <div className="w-36 h-36 rounded-[2.5rem] bg-gradient-to-tr from-indigo-700 to-indigo-500 flex items-center justify-center shadow-2xl shadow-indigo-600/30 relative">
                <User className="w-16 h-16 text-white" />
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2 rounded-xl border-4 border-[#0f172a] shadow-lg">
                  <BadgeCheck className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="absolute -inset-6 border-2 border-indigo-500/10 rounded-[3.5rem] animate-pulse" />
           </div>
           
           <h3 className="text-3xl font-black text-white tracking-tighter uppercase">{user.username}</h3>
           <p className="text-xs font-bold text-indigo-400 uppercase tracking-[0.2em] mt-2 mb-8">{user.role}</p>
           
           <div className="w-full space-y-3">
              <div className="p-4 bg-slate-950/50 border border-slate-800/50 rounded-2xl flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Auth Clearance</span>
                <span className="text-xs font-black text-rose-500 bg-rose-500/10 px-3 py-1 rounded-lg border border-rose-500/20 uppercase tracking-tighter">{user.clearance}</span>
              </div>
              <div className="p-4 bg-slate-950/50 border border-slate-800/50 rounded-2xl flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Registry ID</span>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">{user.id}</span>
              </div>
           </div>
        </div>

        {/* Right Columns: Detailed Metrics & Actions */}
        <div className="md:col-span-2 space-y-8">
           {/* Stats Row */}
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map(s => (
                <div key={s.label} className={`${panelBg} border p-8 rounded-[2rem] flex flex-col items-center justify-center text-center group hover:border-indigo-500/40 transition-all backdrop-blur-md`}>
                  <s.icon className={`w-8 h-8 mb-4 ${s.color} group-hover:scale-110 transition-transform`} />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-tight mb-2">{s.label}</p>
                  <p className="text-sm font-black text-white font-mono">{s.value}</p>
                </div>
              ))}
           </div>

           {/* Detailed Panels */}
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className={`${panelBg} border p-8 rounded-[2.5rem] backdrop-blur-md`}>
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-8">
                   <Shield className="w-4 h-4 text-indigo-400" /> Identity Verification
                 </h4>
                 <div className="space-y-5">
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-800 shadow-inner">
                        <Scan className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-slate-200 uppercase tracking-widest">Neural Biometric</p>
                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter mt-1">ACTIVE_RECOGNIZED</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-800 shadow-inner">
                        <Fingerprint className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-slate-200 uppercase tracking-widest">Fiducial Integrity</p>
                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter mt-1">MATCH_SCORE: 0.992</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-800 shadow-inner">
                        <Globe className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-black text-slate-200 uppercase tracking-widest">Location Trust</p>
                        <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter mt-1">SECURE_VPN_TUNNEL_04</p>
                      </div>
                   </div>
                 </div>
              </div>

              <div className={`${panelBg} border p-8 rounded-[2.5rem] backdrop-blur-md`}>
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-8">
                   <History className="w-4 h-4 text-amber-500" /> Session Audit Log
                 </h4>
                 <div className="space-y-5">
                    {actions.map((a, i) => (
                      <div key={i} className="flex justify-between items-start pb-4 border-b border-slate-800 last:border-0 last:pb-0">
                        <div>
                          <p className="text-[11px] font-bold text-slate-300 leading-tight mb-1">{a.label}</p>
                          <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">{a.time}</p>
                        </div>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest ${
                          a.type === 'security' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {a.type}
                        </span>
                      </div>
                    ))}
                 </div>
              </div>
           </div>

           {/* System Console Message */}
           <div className="p-8 bg-indigo-500/5 border border-indigo-500/20 rounded-[2rem] flex items-center gap-6 shadow-xl">
              <Terminal className="w-8 h-8 text-indigo-400 shrink-0" />
              <p className="text-[11px] font-mono text-indigo-300 leading-relaxed italic opacity-80">
                System_Status: Operative session locked via Multi-spectral Quantum Neural Bridge. Continuous biometric verification active in background thread. Any unauthorized presence will trigger instant terminal lockout.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
