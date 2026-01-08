
import React, { useState } from 'react';
import { 
  Shield, 
  Terminal, 
  TrendingUp, 
  Search, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Cpu,
  Fingerprint
} from 'lucide-react';
import { View } from '../App';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  onLogoAction?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, isCollapsed, toggleCollapse, onLogoAction }) => {
  const [clickCount, setClickCount] = useState(0);
  
  const navItems = [
    { id: 'analyst' as View, icon: Terminal, label: 'SOC Dashboard' },
    { id: 'executive' as View, icon: TrendingUp, label: 'CISO Analytics' },
    { id: 'forensics' as View, icon: Search, label: 'Forensic Lab' },
    { id: 'settings' as View, icon: Settings, label: 'Security Policy' },
  ];

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount >= 3) {
      if (onLogoAction) onLogoAction();
      setClickCount(0);
    }
    // Reset click count after a delay
    setTimeout(() => setClickCount(0), 1000);
  };

  return (
    <aside 
      className={`${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 border-r border-slate-800 bg-[#020617]/80 backdrop-blur-2xl flex flex-col z-30`}
    >
      <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={handleLogoClick}>
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-xl shadow-indigo-600/30 relative active:scale-90 transition-transform">
          <Fingerprint className="text-white w-6 h-6" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#020617]"></div>
        </div>
        {!isCollapsed && (
          <div className="animate-in fade-in duration-300">
            <span className="font-black text-xl tracking-tighter text-white">SENTINEL<span className="text-indigo-500">AI</span></span>
            <p className="text-[9px] font-bold text-slate-500 tracking-widest leading-none">THREAT_INTEL_LAB</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 mt-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group relative ${
              activeView === item.id 
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <item.icon className={`w-5 h-5 ${activeView === item.id ? 'text-indigo-400' : 'group-hover:text-slate-200'}`} />
            {!isCollapsed && <span className="font-bold text-sm">{item.label}</span>}
            {activeView === item.id && (
               <div className="absolute right-3 w-1 h-1 rounded-full bg-indigo-400"></div>
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 bg-slate-900/10">
        <button 
          onClick={toggleCollapse}
          className="w-full flex items-center justify-center p-3 rounded-xl hover:bg-slate-800 text-slate-500 transition-colors"
        >
          {isCollapsed ? <ChevronRight /> : <div className="flex items-center gap-2"><ChevronLeft /> <span className="text-xs font-bold uppercase tracking-widest">Dock Panel</span></div>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
