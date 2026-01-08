
import React, { useState } from 'react';
import { Bell, Search, User, Moon, Sun, Trash2, CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { View, Theme } from '../App';
import { AppNotification } from '../types';

interface HeaderProps {
  activeView: View;
  theme: Theme;
  toggleTheme: () => void;
  notifications: AppNotification[];
  onMarkRead: () => void;
  onClear: () => void;
  onProfileClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ activeView, theme, toggleTheme, notifications, onMarkRead, onClear, onProfileClick }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  
  const viewLabels: Record<View, string> = {
    analyst: 'Threat Intelligence Dashboard',
    executive: 'CISO Analytics Explorer',
    forensics: 'AI Forensic Analysis Lab',
    settings: 'Security Policy Settings',
    'asset-mesh': 'Organizational Asset Mesh Reconstruction',
    profile: 'Identity & Access Profile'
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className={`h-16 border-b backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40 transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-950/50 border-slate-800 text-slate-200' : 'bg-white/80 border-slate-200 text-slate-800'}`}>
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold tracking-tight">{viewLabels[activeView]}</h1>
        <div className="hidden md:flex items-center gap-2 bg-indigo-500/10 text-indigo-400 text-xs font-black px-3 py-1 rounded-full border border-indigo-500/20">
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
          ACTIVE_MONITORING_L5
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div className="hidden lg:flex items-center relative group">
          <Search className="absolute left-3 w-4 h-4 text-slate-500 transition-colors group-focus-within:text-indigo-500" />
          <input 
            type="text" 
            placeholder="Search assets, IPs, logs..." 
            className={`pl-10 pr-4 py-1.5 border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-64 transition-all ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100 border-slate-200'}`}
          />
        </div>
        
        <div className="flex items-center gap-1 sm:gap-3">
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-xl transition-all border ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'}`}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-xl transition-all border ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-indigo-600'}`}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-950 animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-[-1]" onClick={() => setShowNotifications(false)}></div>
                <div className={`absolute right-0 mt-3 w-80 rounded-2xl border shadow-2xl animate-in fade-in slide-in-from-top-2 z-50 overflow-hidden ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Security Alerts</h4>
                    <div className="flex gap-2">
                      <button onClick={onMarkRead} className="p-1 hover:text-indigo-400 transition-colors" title="Mark all as read">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button onClick={onClear} className="p-1 hover:text-rose-400 transition-colors" title="Clear all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                    {notifications.length > 0 ? (
                      notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-slate-800/50 flex gap-3 hover:bg-slate-800/10 transition-colors relative ${!n.read ? 'bg-indigo-500/5' : ''}`}>
                          <div className={`p-2 rounded-lg h-fit ${
                            n.type === 'alert' ? 'bg-rose-500/10 text-rose-500' : 
                            n.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 
                            'bg-indigo-500/10 text-indigo-400'
                          }`}>
                            {n.type === 'alert' ? <AlertCircle className="w-4 h-4" /> : n.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{n.title}</p>
                            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{n.message}</p>
                            <p className="text-[9px] text-slate-600 mt-2 font-mono">{n.timestamp.toLocaleTimeString()}</p>
                          </div>
                          {!n.read && (
                            <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <CheckCircle2 className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Awaiting new data stream...</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 pl-4 sm:pl-6 border-l border-slate-800">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black tracking-tight">Admin Console</p>
            <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-black">L-3 CLEARANCE</p>
          </div>
          <div 
            onClick={onProfileClick}
            className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 transform hover:scale-105 transition-transform cursor-pointer"
          >
            <User className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
