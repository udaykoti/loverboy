
import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  ShieldAlert, 
  ChevronRight, 
  Lock, 
  User, 
  Sparkles, 
  Loader2, 
  RefreshCw, 
  Terminal as TerminalIcon, 
  Globe, 
  Radio, 
  Database, 
  ArrowRight,
  Crosshair,
  Zap,
  Cpu,
  Server,
  Network,
  Info,
  AlertTriangle,
  Send,
  MessageSquare,
  Bot,
  BrainCircuit,
  CornerDownRight,
  Download,
  ExternalLink,
  BookOpen,
  History
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import { ThreatEvent, KillChainStage } from '../types';
import { explainRiskScore, queryIncidentContext } from '../services/geminiService';
import { generateForensicPDF } from '../services/pdfService';

interface AnalystViewProps {
  theme?: 'dark' | 'light';
  onThreatUpdate?: (msg: string) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: any[];
}

const KILL_CHAIN_ORDER: KillChainStage[] = [
  'Reconnaissance',
  'Privilege Abuse',
  'Data Discovery',
  'Collection',
  'Exfiltration',
  'Cover-up'
];

const INITIAL_THREATS: ThreatEvent[] = [
  {
    id: 'INC-7721',
    timestamp: '2024-05-12 15:42:01',
    source: 'usr_admin_svc',
    destination: '45.2.1.2 (RU_NODE_X)',
    type: 'Drip Exfiltration',
    severity: 'High',
    description: 'Slow-rate egress of encrypted .parquet blobs detected.',
    status: 'Open',
    killChainStage: 'Exfiltration',
    confidence: 88,
    riskFactors: [
      { name: 'Anomalous Dest IP', weight: 40, description: 'IP associated with high-risk region.' },
      { name: 'Low Bandwidth', weight: 30, description: 'Transfer rate mimics manual scraping.' },
      { name: 'Role Mismatch', weight: 18, description: 'Administrative service accessing finance DB.' }
    ]
  },
  {
    id: 'INC-7722',
    timestamp: '2024-05-12 15:44:12',
    source: '10.0.4.122 (Finance_Shared)',
    destination: 'Honeytoken_PII.xlsx',
    type: 'Deception Trigger',
    severity: 'Deception',
    description: 'Unauthorized access to marked honeytoken file.',
    status: 'Investigating',
    killChainStage: 'Data Discovery',
    confidence: 100,
    riskFactors: [
      { name: 'Deception Hit', weight: 100, description: 'Instant compromise confirmation via Honeytoken.' }
    ]
  },
  {
    id: 'INC-7723',
    timestamp: '2024-05-12 15:48:55',
    source: 'ext_vpn_01',
    destination: 'internal_core_db',
    type: 'Lateral Movement',
    severity: 'Medium',
    description: 'Unexpected hop from VPN gateway to core database detected.',
    status: 'Mitigated',
    killChainStage: 'Privilege Abuse',
    confidence: 65,
    riskFactors: [
      { name: 'Suspicious Path', weight: 55, description: 'Unusual network route for this user.' },
      { name: 'Credential Spraying', weight: 20, description: 'Pattern of failed login attempts nearby.' }
    ]
  }
];

const ASSET_MESH = Array.from({ length: 12 }).map((_, i) => ({
  id: `Node-${i}`,
  status: Math.random() > 0.8 ? 'compromised' : Math.random() > 0.6 ? 'suspicious' : 'secure',
  load: Math.floor(Math.random() * 100)
}));

const RiskMeter: React.FC<{ score: number }> = ({ score }) => {
  const getColor = (s: number) => {
    if (s > 75) return 'text-rose-500';
    if (s > 40) return 'text-amber-500';
    return 'text-emerald-500';
  };
  const getGlow = (s: number) => {
    if (s > 75) return 'shadow-[0_0_15px_rgba(244,63,94,0.4)]';
    if (s > 40) return 'shadow-[0_0_15px_rgba(245,158,11,0.4)]';
    return 'shadow-[0_0_15px_rgba(16,185,129,0.4)]';
  };

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle
          cx="64"
          cy="64"
          r="54"
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          className="text-slate-800"
        />
        <circle
          cx="64"
          cy="64"
          r="54"
          stroke="currentColor"
          strokeWidth="10"
          fill="transparent"
          strokeDasharray={339.29}
          strokeDashoffset={339.29 - (score / 100) * 339.29}
          className={`${getColor(score)} transition-all duration-1000 ease-out stroke-round`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-black font-mono ${getColor(score)} ${getGlow(score)}`}>
          {score}
        </span>
        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 mt-1">Risk Factor</span>
      </div>
    </div>
  );
};

const AnalystView: React.FC<AnalystViewProps> = ({ theme = 'dark', onThreatUpdate }) => {
  const [incidents, setIncidents] = useState<ThreatEvent[]>(INITIAL_THREATS);
  const [selectedIncident, setSelectedIncident] = useState<ThreatEvent | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refreshInterval = setInterval(() => handleRefresh(), 30000);
    return () => clearInterval(refreshInterval);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory]);

  // Initial AI summary on selection
  useEffect(() => {
    if (selectedIncident) {
      setChatHistory([]);
      handleAiQuery("Briefly analyze this incident and identify the most likely targeted data.");
    } else {
      setChatHistory([]);
    }
  }, [selectedIncident]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastUpdated(new Date());
      setIsRefreshing(false);
      setIncidents(prev => prev.map(inc => ({
        ...inc,
        confidence: Math.min(100, Math.max(0, inc.confidence + (Math.random() > 0.5 ? 1 : -1)))
      })));
      if (Math.random() > 0.8 && onThreatUpdate) {
        onThreatUpdate("Network flux detected in Subnet-04.");
      }
    }, 1200);
  };

  const handleAiQuery = async (query: string) => {
    if (!selectedIncident || !query.trim()) return;
    
    const newUserMsg: ChatMessage = { role: 'user', content: query };
    setChatHistory(prev => [...prev, newUserMsg]);
    setUserInput('');
    setIsAiLoading(true);

    try {
      const { text, sources } = await queryIncidentContext(selectedIncident, query);
      const newAiMsg: ChatMessage = { role: 'assistant', content: text, sources };
      setChatHistory(prev => [...prev, newAiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = { role: 'assistant', content: "Error communicating with Sentinel-AI core. Please verify connectivity." };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!selectedIncident || chatHistory.length === 0) return;
    
    const content = chatHistory.map(m => {
      let msg = `# ${m.role.toUpperCase()}\n${m.content}`;
      if (m.sources && m.sources.length > 0) {
        msg += "\n\nSources:\n" + m.sources.map(s => `- ${s.web?.title || s.web?.uri}: ${s.web?.uri}`).join('\n');
      }
      return msg;
    }).join('\n\n');
    const header = `FORENSIC INVESTIGATION LOG: ${selectedIncident.id}\nSource: ${selectedIncident.source}\nDestination: ${selectedIncident.destination}\nConfidence: ${selectedIncident.confidence}%\n\n`;
    
    generateForensicPDF(`Investigation Log - ${selectedIncident.id}`, header + content, selectedIncident.id);
  };

  const getStatusBadge = (status: ThreatEvent['status']) => {
    const base = "flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border shadow-sm transition-all";
    switch (status) {
      case 'Open': 
        return (
          <span className={`${base} bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse`}>
            <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
            {status}
          </span>
        );
      case 'Investigating': 
        return (
          <span className={`${base} bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse-slow`}>
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
            {status}
          </span>
        );
      case 'Mitigated': 
        return (
          <span className={`${base} bg-emerald-500/20 text-emerald-400 border-emerald-500/40`}>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            {status}
          </span>
        );
      default: 
        return <span className={`${base} bg-slate-500/20 text-slate-400 border-slate-500/40`}>{status}</span>;
    }
  };

  const panelBg = theme === 'dark' ? 'bg-[#0f172a]/60 border-slate-800 shadow-2xl' : 'bg-white border-slate-200 shadow-xl';

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Summary Stats Overlay */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className={`${panelBg} border p-6 rounded-3xl relative overflow-hidden group`}>
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Signal Integrity</h4>
            <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-black font-mono">98.2<span className="text-xs">%</span></span>
            <div className="flex gap-0.5 mb-2 h-4 items-end">
              {[4, 7, 2, 9, 5, 8, 3].map((h, i) => (
                <div key={i} className="w-1 bg-indigo-500/40 rounded-full" style={{ height: `${h * 10}%` }} />
              ))}
            </div>
          </div>
        </div>

        <div className={`${panelBg} border p-6 rounded-3xl relative overflow-hidden group`}>
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Asset Mesh Health</h4>
            <Server className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {ASSET_MESH.map(node => (
              <div key={node.id} className={`w-3 h-3 rounded-sm rotate-45 ${node.status === 'compromised' ? 'bg-rose-500 shadow-rose-500/40 scale-125' : node.status === 'suspicious' ? 'bg-amber-500 shadow-amber-500/40' : 'bg-emerald-500/20 border border-emerald-500/40'}`} />
            ))}
          </div>
        </div>

        <div className={`${panelBg} border p-6 rounded-3xl relative overflow-hidden group`}>
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Ingest Bandwidth</h4>
            <Network className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-xl font-black font-mono mt-1 tracking-tighter">1.2<span className="text-slate-500 text-xs">PB/DAY</span></p>
        </div>

        <div className={`${panelBg} border p-6 rounded-3xl relative overflow-hidden group`}>
          <div className="flex justify-between items-start mb-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Threat Queue</h4>
            <ShieldAlert className="w-4 h-4 text-rose-500 animate-bounce" />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-4xl font-black text-rose-500">03</span>
            <p className="text-[8px] font-black text-slate-500 uppercase">Mean Time To Detection: 42s</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Feed Container */}
        <div className="xl:col-span-7 space-y-6">
          <div className={`${panelBg} border rounded-[2.5rem] overflow-hidden flex flex-col h-[700px] relative`}>
             <div className={`p-6 border-b flex items-center justify-between ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                <div className="flex items-center gap-4">
                   <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                     <TerminalIcon className="w-4 h-4 text-indigo-500" />
                   </div>
                   <div>
                     <h3 className="font-black text-xs uppercase tracking-widest leading-none">Global Intelligence Stream</h3>
                     <div className="flex items-center gap-2 mt-1.5">
                        <History className="w-2.5 h-2.5 text-slate-500" />
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none">
                          Last Sync: {lastUpdated.toLocaleTimeString()}
                        </span>
                        {isRefreshing ? (
                          <div className="flex items-center gap-1">
                             <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                             <span className="text-[7px] font-black text-emerald-500/70 uppercase animate-pulse">Fetching...</span>
                          </div>
                        ) : (
                          <div className="w-1 h-1 bg-emerald-500/40 rounded-full" />
                        )}
                     </div>
                   </div>
                </div>
                <button onClick={handleRefresh} className="p-2 hover:bg-slate-800 rounded-lg transition-colors group">
                  <RefreshCw className={`w-4 h-4 text-slate-400 group-hover:text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {incidents.map((incident) => (
                  <div 
                    key={incident.id}
                    onClick={() => setSelectedIncident(incident)}
                    className={`p-5 rounded-3xl border transition-all cursor-pointer relative group ${
                      selectedIncident?.id === incident.id ? 'bg-indigo-600/10 border-indigo-500/50' : 'bg-slate-900/20 border-slate-800/50 hover:border-slate-700 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-4">
                       <div className="flex items-center gap-3">
                         {getStatusBadge(incident.status)}
                         <span className={`px-2 py-0.5 rounded text-[9px] font-black border uppercase tracking-tighter ${incident.severity === 'High' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                           {incident.severity}
                         </span>
                       </div>
                       <span className="text-[10px] font-mono text-slate-500 tracking-tighter">{incident.id} • {incident.timestamp.split(' ')[1]}</span>
                    </div>
                    <div className="flex justify-between items-end">
                       <div>
                         <h4 className="text-sm font-bold text-white">{incident.type}</h4>
                         <p className="text-xs text-slate-500 mt-1 font-mono">{incident.source} <ArrowRight className="w-2 h-2 inline text-indigo-500 mx-1" /> {incident.destination}</p>
                       </div>
                       <div className={`text-xl font-black font-mono leading-none ${incident.confidence > 75 ? 'text-rose-500' : 'text-indigo-400'}`}>{incident.confidence}%</div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Forensic Sidepanel with AI Assistant */}
        <div className="xl:col-span-5 space-y-6 h-[700px] flex flex-col">
          {selectedIncident ? (
            <div className={`${panelBg} border rounded-[2.5rem] flex flex-col flex-1 shadow-2xl animate-in slide-in-from-right-4 duration-500 overflow-hidden`}>
               <div className="p-6 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BrainCircuit className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Sentinel-AI Assistant</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {chatHistory.length > 0 && (
                      <button 
                        onClick={handleDownloadPDF}
                        className="text-indigo-400 hover:text-white transition-colors p-1"
                        title="Export Log to PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => setSelectedIncident(null)} className="text-slate-500 hover:text-white transition-colors">&times;</button>
                  </div>
               </div>
               
               {/* Context Info Area */}
               <div className="p-6 bg-slate-950/30 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Focus</p>
                    <p className="text-xs font-bold text-indigo-400">{selectedIncident.id} • {selectedIncident.type}</p>
                  </div>
                  <RiskMeter score={selectedIncident.confidence} />
               </div>

               {/* Chat Conversation Area */}
               <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-[radial-gradient(#1e293b_0.5px,transparent_0.5px)] [background-size:24px_24px]">
                  {chatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                      <Bot className="w-12 h-12 mb-4 text-indigo-500" />
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                        Awaiting commands.<br/>Consult Sentinel-AI for deep forensic insights.
                      </p>
                    </div>
                  ) : (
                    chatHistory.map((msg, idx) => (
                      <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2`}>
                        <div className={`max-w-[90%] p-4 rounded-2xl text-xs font-mono leading-relaxed shadow-lg ${
                          msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-none'
                        }`}>
                          <div className="flex items-center gap-2 mb-2 opacity-50 text-[9px] font-black uppercase tracking-widest">
                            {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3 text-indigo-400" />}
                            {msg.role === 'user' ? 'ANALYST_L3' : 'SENTINEL_AI'}
                          </div>
                          <div className="prose prose-invert prose-xs max-w-none">
                            {msg.content}
                          </div>
                          
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-white/10">
                              <p className="text-[8px] font-black uppercase tracking-widest opacity-50 mb-2 flex items-center gap-1">
                                <Globe className="w-2 h-2" /> Research Grounding
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {msg.sources.map((source, sIdx) => (
                                  <a 
                                    key={sIdx} 
                                    href={source.web?.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-[8px] text-indigo-300 flex items-center gap-1 transition-colors"
                                  >
                                    <ExternalLink className="w-2 h-2" />
                                    {source.web?.title || 'Source'}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {isAiLoading && (
                    <div className="flex justify-start animate-pulse">
                      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-tl-none">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
               </div>

               {/* Suggestion Chips */}
               <div className="px-6 py-3 flex gap-2 overflow-x-auto no-scrollbar border-t border-slate-800 bg-slate-950/20">
                  {[
                    'What data was targeted?', 
                    'What are the known vulnerabilities?', 
                    'Analyze attack vector', 
                    'Mitigation strategy'
                  ].map((chip) => (
                    <button 
                      key={chip}
                      onClick={() => handleAiQuery(chip)}
                      className="whitespace-nowrap px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full text-[9px] font-black text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all active:scale-95 uppercase tracking-widest flex items-center gap-2 group"
                    >
                      <BookOpen className="w-3 h-3 group-hover:animate-pulse" />
                      {chip}
                    </button>
                  ))}
               </div>

               {/* Chat Input Field */}
               <div className="p-6 bg-slate-900/80 border-t border-slate-800">
                  <form 
                    onSubmit={(e) => { e.preventDefault(); handleAiQuery(userInput); }}
                    className="relative"
                  >
                    <input 
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="COMMAND_SENTINEL_AI..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-6 pr-14 py-4 text-xs font-mono focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-all placeholder:text-slate-600 text-white"
                    />
                    <button 
                      type="submit"
                      disabled={!userInput.trim() || isAiLoading}
                      className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 rounded-xl flex items-center justify-center transition-all text-white active:scale-90"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                  <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-3 text-center">
                    Level 3 Clearance • GPT-4o Class Intelligence Active
                  </p>
               </div>
            </div>
          ) : (
            <div className={`${panelBg} border rounded-[2.5rem] flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30 shadow-inner`}>
               <div className="relative mb-6">
                 <Database className="w-20 h-20 text-slate-600" />
                 <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
               </div>
               <h3 className="text-xl font-black uppercase tracking-widest mb-2 text-slate-500">No Signal Selected</h3>
               <p className="text-xs font-medium text-slate-600 max-w-[240px] leading-relaxed">
                 Select a live signal from the intelligence stream to initiate deep forensic behavioral analysis and AI-assisted investigation.
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalystView;
