
import React, { useState, useEffect, useRef } from 'react';
import { Send, Terminal as TerminalIcon, X, Loader2, Cpu, EyeOff, ShieldAlert, Sparkles } from 'lucide-react';
import { queryGhostAgent } from '../services/geminiService';

interface SecretChatbotProps {
  onClose: () => void;
  theme?: 'dark' | 'light';
}

const SecretChatbot: React.FC<SecretChatbotProps> = ({ onClose, theme = 'dark' }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ghost', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await queryGhostAgent(userMsg);
      setMessages(prev => [...prev, { role: 'ghost', content: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ghost', content: "[ERROR] SYSTEM_LINK_INTERRUPTED. Retrying bridge..." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 w-[450px] h-[600px] z-[100] animate-in slide-in-from-bottom-8 zoom-in-95 duration-500">
      <div className={`h-full flex flex-col rounded-[2rem] border-2 shadow-[0_0_50px_rgba(99,102,241,0.2)] overflow-hidden transition-all backdrop-blur-3xl ${
        theme === 'dark' ? 'bg-[#020617]/90 border-indigo-500/40' : 'bg-white/90 border-indigo-200'
      }`}>
        {/* Header */}
        <div className="p-5 border-b border-indigo-500/20 bg-indigo-500/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="relative">
                <Cpu className="w-5 h-5 text-indigo-400" />
                <div className="absolute inset-0 bg-indigo-400 blur-md opacity-30 animate-pulse" />
             </div>
             <div>
               <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em]">Phantom_Agent_v2.1</h3>
               <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-0.5">UNFILTERED_TRUTH_PROTOCOL</p>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-rose-500/10 hover:text-rose-500 rounded-xl transition-all text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar font-mono text-[11px] leading-relaxed bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
              <EyeOff className="w-12 h-12 mb-4 text-indigo-400 animate-pulse" />
              <p className="font-black uppercase tracking-widest text-indigo-300">Shadow Bridge Established</p>
              <p className="text-[9px] mt-2 text-slate-500">Querying this agent does not log into the main telemetry feed. Ask for deeper vulnerability analysis.</p>
            </div>
          )}
          
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] p-4 rounded-2xl relative ${
                m.role === 'user' 
                ? 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-100 rounded-tr-none' 
                : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-none'
              }`}>
                <div className="flex items-center gap-2 mb-2 opacity-40 text-[8px] font-black uppercase tracking-tighter">
                  {m.role === 'user' ? 'OPERATOR' : 'PHANTOM'}
                </div>
                {m.content}
                {m.role === 'ghost' && <Sparkles className="absolute -top-1 -left-1 w-3 h-3 text-indigo-400" />}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start animate-pulse">
               <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                 <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                 <span className="text-[9px] font-black text-slate-500 uppercase">Decrypting_Signal...</span>
               </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-indigo-500/20 bg-slate-950/50">
           <form onSubmit={handleSubmit} className="relative">
             <TerminalIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500/50" />
             <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ENTER_HIDDEN_COMMAND..."
              className="w-full bg-slate-900/50 border border-indigo-500/20 rounded-xl pl-12 pr-14 py-4 text-xs font-mono focus:ring-1 focus:ring-indigo-500/50 focus:outline-none placeholder:text-slate-600 text-indigo-100"
             />
             <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-lg flex items-center justify-center transition-all shadow-lg shadow-indigo-600/20"
             >
               <Send className="w-4 h-4 text-white" />
             </button>
           </form>
           <div className="mt-4 flex items-center justify-center gap-6 opacity-30">
              <div className="flex items-center gap-2 text-[8px] font-black text-slate-500">
                <ShieldAlert className="w-2 h-2" /> E2EE_TUNNEL
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black text-slate-500">
                <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" /> SYNC_ACTIVE
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SecretChatbot;
