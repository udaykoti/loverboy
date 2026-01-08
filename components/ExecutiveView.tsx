
import React, { useState } from 'react';
import { TrendingUp, DollarSign, ShieldCheck, Globe, AlertCircle, FileText, User, ArrowRight, Activity, Zap, BarChart3, Target, Info, Network, Sparkles, Loader2, Download, Maximize2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis } from 'recharts';
import { getExecutiveRiskBrief } from '../services/geminiService';
import { generateForensicPDF } from '../services/pdfService';

interface ExecutiveViewProps {
  theme?: 'dark' | 'light';
  onReconstructMesh?: () => void;
}

const DATA_EXPOSURE = [
  { name: 'PII', value: 400, color: '#f43f5e' },
  { name: 'IP / Secrets', value: 300, color: '#6366f1' },
  { name: 'Financials', value: 300, color: '#f59e0b' },
  { name: 'Internal Wiki', value: 200, color: '#10b981' },
];

const COMPLIANCE_DRIFT = [
  { day: 'Mon', score: 98 },
  { day: 'Tue', score: 97 },
  { day: 'Wed', score: 94 },
  { day: 'Thu', score: 95 },
  { day: 'Fri', score: 99 },
  { day: 'Sat', score: 98 },
  { day: 'Sun', score: 98.5 },
];

const RISK_MATRIX = [
  { probability: 80, impact: 90, name: 'Cloud Exfil', size: 400 },
  { probability: 40, impact: 70, name: 'Insider Scrape', size: 200 },
  { probability: 20, impact: 100, name: 'Database Breach', size: 500 },
  { probability: 60, impact: 30, name: 'AI Prompt Leak', size: 150 },
  { probability: 10, impact: 20, name: 'VLAN Hop', size: 100 },
];

const HIGH_RISK_USERS = [
  { 
    name: 'j_doe_finance', 
    role: 'Financial Controller', 
    score: 94, 
    breakdown: [
      { factor: 'Anomalous Bulk Export', value: 45 },
      { factor: 'Unauthorized Region Login', value: 30 },
      { factor: 'Shared Credential Use', value: 19 }
    ]
  },
  { 
    name: 'usr_admin_svc', 
    role: 'System Admin Service', 
    score: 88,
    breakdown: [
      { factor: 'Service Token Abuse', value: 60 },
      { factor: 'Massive Query Execution', value: 28 }
    ]
  },
  { 
    name: 'm_smith_eng', 
    role: 'DevOps Engineer', 
    score: 72,
    breakdown: [
      { factor: 'Excessive Secrets Pull', value: 40 },
      { factor: 'Shadow IT Discovery', value: 32 }
    ]
  },
  { 
    name: 'a_jones_hr', 
    role: 'HR Partner', 
    score: 65,
    breakdown: [
      { factor: 'PII Scraping Patterns', value: 50 },
      { factor: 'Off-hours Document Access', value: 15 }
    ]
  },
];

const ExecutiveView: React.FC<ExecutiveViewProps> = ({ theme = 'dark', onReconstructMesh }) => {
  const [brief, setBrief] = useState<string | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);
  const panelBg = theme === 'dark' ? 'bg-[#0f172a] border-slate-800 shadow-2xl' : 'bg-white border-slate-200 shadow-lg';

  const handleGenerateBrief = async () => {
    setLoadingBrief(true);
    setBrief(null);
    try {
      const res = await getExecutiveRiskBrief(DATA_EXPOSURE);
      setBrief(res || "Brief generation failed.");
    } catch (err) {
      console.error(err);
      setBrief("Could not connect to AI advisor.");
    } finally {
      setLoadingBrief(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!brief) return;
    generateForensicPDF("AI Executive Strategic Briefing", brief, "CISO-STRAT-BRIEF");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter uppercase leading-none">Security Posture <span className="text-indigo-500">Analytics</span></h2>
          <p className="text-slate-500 text-sm font-bold tracking-widest uppercase mt-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" /> Automated Compliance Verification Stream
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={onReconstructMesh}
            className="flex items-center gap-3 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-3xl text-xs font-black shadow-lg transition-all active:scale-95 border border-slate-700"
          >
            <Network className="w-4 h-4 text-indigo-400" /> RECONSTRUCT MESH
          </button>
          <button 
            onClick={handleGenerateBrief}
            disabled={loadingBrief}
            className="flex items-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-3xl text-xs font-black shadow-2xl shadow-indigo-600/30 transition-all active:scale-95 border border-indigo-500/30 disabled:opacity-50"
          >
            {loadingBrief ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            AI BOARD BRIEF
          </button>
        </div>
      </div>

      {brief && (
        <div className="p-8 bg-indigo-600/10 border border-indigo-500/30 rounded-[2.5rem] animate-in slide-in-from-top-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Sparkles className="w-32 h-32 text-indigo-500" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> AI Strategic Briefing
            </h3>
            <div className="flex items-center gap-4">
              <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 text-indigo-400 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
              >
                <Download className="w-3 h-3" /> Export PDF
              </button>
              <button onClick={() => setBrief(null)} className="text-slate-500 hover:text-white transition-colors">&times;</button>
            </div>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed italic whitespace-pre-wrap">{brief}</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* KPI: Exposure Value */}
        <div className={`p-8 rounded-[2.5rem] relative overflow-hidden group shadow-2xl h-full flex flex-col justify-between transition-all duration-500 ${theme === 'dark' ? 'bg-gradient-to-br from-rose-950/40 via-[#0f172a] to-[#0f172a] border border-rose-500/20 shadow-rose-500/5' : 'bg-white border-slate-100 shadow-slate-200'}`}>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
               <div className="p-4 bg-rose-500/10 rounded-3xl border border-rose-500/20">
                 <DollarSign className="w-8 h-8 text-rose-500" />
               </div>
               <span className="text-[10px] font-black text-rose-500 bg-rose-500/10 px-4 py-1.5 rounded-full border border-rose-500/20 tracking-widest uppercase">CRITICAL</span>
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Est. Regulatory Liability</p>
            <h3 className={`text-6xl font-black mt-2 tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>$4.2<span className="text-rose-500 text-2xl">M</span></h3>
            <p className="text-rose-400 text-xs mt-8 flex items-center gap-2 font-black uppercase tracking-tighter animate-pulse">
              <TrendingUp className="w-4 h-4" /> +12% Delta Detected
            </p>
          </div>
          <AlertCircle className="absolute -right-12 -bottom-12 w-56 h-56 text-rose-500/5 group-hover:scale-110 transition-transform duration-1000 pointer-events-none" />
        </div>

        {/* Tactical Risk Matrix */}
        <div className={`${panelBg} border p-8 rounded-[2.5rem] xl:col-span-2 relative overflow-hidden group`}>
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="font-black text-xs text-slate-400 flex items-center gap-3 uppercase tracking-widest">
              <Target className="w-5 h-5 text-indigo-400" /> Attack Vector Matrix
            </h3>
            <button 
              onClick={onReconstructMesh}
              className="flex items-center gap-2 text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-[0.2em]"
            >
              <Maximize2 className="w-3 h-3" /> Full Mesh View
            </button>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                <XAxis type="number" dataKey="probability" name="Probability" unit="%" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="impact" name="Impact" unit="%" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <ZAxis type="number" dataKey="size" range={[100, 1000]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px', color: '#fff' }} />
                <Scatter name="Threats" data={RISK_MATRIX} fill="#6366f1">
                  {RISK_MATRIX.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.impact > 70 ? '#f43f5e' : '#6366f1'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compliance Drift */}
        <div className={`${panelBg} border p-8 rounded-[2.5rem] relative overflow-hidden group`}>
          <h3 className="font-black text-xs text-slate-400 flex items-center gap-3 uppercase tracking-widest mb-8">
            <ShieldCheck className="w-5 h-5 text-emerald-500" /> Compliance Drift
          </h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={COMPLIANCE_DRIFT}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="score" stroke="#10b981" fillOpacity={1} fill="url(#colorScore)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-black text-slate-500 uppercase">Current Score</span>
              <span className="text-xl font-black text-emerald-500">98.5%</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500 w-[98.5%]" />
            </div>
          </div>
        </div>
      </div>

      {/* High Risk Users Table */}
      <div className={`${panelBg} border rounded-[2.5rem] overflow-hidden`}>
        <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
           <h3 className="font-black text-xs text-slate-400 flex items-center gap-3 uppercase tracking-widest">
             <User className="w-5 h-5 text-indigo-400" /> High-Risk Identities
           </h3>
           <button className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest">Full Directory Analysis</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Identity</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Role</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Risk Profile</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {HIGH_RISK_USERS.map((user) => (
                <tr key={user.name} className="group hover:bg-indigo-500/5 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-indigo-400 border border-slate-700">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-bold text-sm text-white">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-xs text-slate-400 font-medium">{user.role}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="flex-1 max-w-[120px] bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${user.score > 80 ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${user.score}%` }} />
                      </div>
                      <span className={`text-xs font-black ${user.score > 80 ? 'text-rose-500' : 'text-amber-500'}`}>{user.score}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 text-slate-500 hover:text-white transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveView;
