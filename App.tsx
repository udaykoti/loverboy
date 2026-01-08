
import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Settings, 
  TrendingUp,
  Terminal as TerminalIcon,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import AnalystView from './components/AnalystView';
import ExecutiveView from './components/ExecutiveView';
import ForensicExplorer from './components/ForensicExplorer';
import AssetMeshView from './components/AssetMeshView';
import SecretChatbot from './components/SecretChatbot';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AuthView from './components/AuthView';
import ProfileView from './components/ProfileView';
import { AppNotification, UserSession } from './types';

export type View = 'analyst' | 'executive' | 'forensics' | 'settings' | 'asset-mesh' | 'profile';
export type Theme = 'dark' | 'light';

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: '1',
    title: 'New Critical Threat',
    message: 'Drip exfiltration detected on usr_admin_svc.',
    type: 'alert',
    timestamp: new Date(),
    read: false
  },
  {
    id: '2',
    title: 'System Health OK',
    message: 'Global node sync completed successfully.',
    type: 'success',
    timestamp: new Date(Date.now() - 3600000),
    read: true
  }
];

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [activeView, setActiveView] = useState<View>('analyst');
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [theme, setTheme] = useState<Theme>('dark');
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [showSecretBot, setShowSecretBot] = useState(false);

  // Persistence
  useEffect(() => {
    const savedSession = localStorage.getItem('sentinel_session');
    if (savedSession) {
      setUser(JSON.parse(savedSession));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (session: UserSession) => {
    setUser(session);
    setIsAuthenticated(true);
    localStorage.setItem('sentinel_session', JSON.stringify(session));
    addNotification({ title: 'System Access', message: `Welcome back, ${session.username}. Clearance validated.`, type: 'success' });
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('sentinel_session');
    setActiveView('analyst');
  };

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const addNotification = useCallback((notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: AppNotification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 20));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#020617';
    } else {
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc';
    }
  }, [theme]);

  if (!isAuthenticated) {
    return <AuthView onLogin={handleLogin} theme={theme} />;
  }

  return (
    <div className={`flex h-screen transition-all duration-500 ${theme === 'dark' ? 'bg-[#020617] text-slate-100' : 'bg-slate-50 text-slate-900'} overflow-hidden selection:bg-indigo-500/30`}>
      <Sidebar 
        activeView={activeView === 'asset-mesh' ? 'executive' : activeView === 'profile' ? 'analyst' : activeView} 
        setActiveView={setActiveView} 
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setSidebarCollapsed(!isSidebarCollapsed)}
        onLogoAction={() => setShowSecretBot(true)}
      />
      
      <div className="flex-1 flex flex-col min-w-0 relative">
        <Header 
          activeView={activeView === 'asset-mesh' ? 'executive' : activeView} 
          isLive={isLiveMode} 
          theme={theme} 
          toggleTheme={toggleTheme}
          notifications={notifications}
          onMarkRead={markAllAsRead}
          onClear={clearNotifications}
          onProfileClick={() => setActiveView('profile')}
        />
        
        <main className={`flex-1 overflow-y-auto relative transition-colors duration-500 ${theme === 'dark' ? 'bg-grid-slate-900/[0.1]' : 'bg-grid-slate-200/[0.5]'}`}>
          {/* Dashboard Mode Toggle Overlay */}
          {activeView !== 'profile' && activeView !== 'forensics' && activeView !== 'asset-mesh' && (
            <div className="sticky top-4 right-8 z-20 flex justify-end px-8 pointer-events-none">
              <div className={`backdrop-blur-md border p-1 rounded-xl shadow-2xl pointer-events-auto flex items-center gap-1 transition-all ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800 shadow-indigo-500/10' : 'bg-white/80 border-slate-200 shadow-slate-200/50'}`}>
                 <button 
                  onClick={() => setActiveView('analyst')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeView === 'analyst' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:text-indigo-600'}`}
                 >
                  <TerminalIcon className="w-3.5 h-3.5" /> SOC ANALYST
                 </button>
                 <button 
                  onClick={() => setActiveView('executive')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeView === 'executive' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-emerald-600'}`}
                 >
                  <TrendingUp className="w-3.5 h-3.5" /> CISO EXECUTIVE
                 </button>
              </div>
            </div>
          )}

          <div className="container mx-auto p-4 md:p-8 max-w-[1600px]">
            {activeView === 'analyst' && <AnalystView theme={theme} onThreatUpdate={(msg) => addNotification({ title: 'Threat Intelligence', message: msg, type: 'alert' })} />}
            {activeView === 'executive' && <ExecutiveView theme={theme} onReconstructMesh={() => setActiveView('asset-mesh')} />}
            {activeView === 'forensics' && <ForensicExplorer theme={theme} />}
            {activeView === 'asset-mesh' && <AssetMeshView onBack={() => setActiveView('executive')} theme={theme} />}
            {activeView === 'profile' && user && <ProfileView user={user} onLogout={handleLogout} onBack={() => setActiveView('analyst')} theme={theme} />}
            {activeView === 'settings' && (
              <div className="flex flex-col items-center justify-center h-[70vh] opacity-30">
                <Settings className="w-20 h-20 mb-4 animate-spin-slow" />
                <h2 className="text-2xl font-bold font-mono uppercase tracking-widest">System_Config_Locked</h2>
                <p className="font-mono text-sm">Level 3 Clearance Required for Modification</p>
              </div>
            )}
          </div>
        </main>

        {showSecretBot && <SecretChatbot onClose={() => setShowSecretBot(false)} theme={theme} />}
      </div>
      
      {/* Background patterns */}
      <div className={`fixed inset-0 pointer-events-none z-[-1] opacity-20 transition-opacity duration-1000`} 
           style={{ backgroundImage: theme === 'dark' ? `radial-gradient(#1e293b 0.5px, transparent 0.5px)` : `radial-gradient(#cbd5e1 0.5px, transparent 0.5px)`, backgroundSize: '24px 24px' }} />
    </div>
  );
};

export default App;
