
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { ShieldAlert, Activity, Users, Database, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';
import { SecurityMetric } from '../types';

const MOCK_TIME_DATA = [
  { time: '00:00', traffic: 120, threats: 1 },
  { time: '04:00', traffic: 80, threats: 0 },
  { time: '08:00', traffic: 450, threats: 4 },
  { time: '12:00', traffic: 890, threats: 12 },
  { time: '16:00', traffic: 720, threats: 7 },
  { time: '20:00', traffic: 310, threats: 3 },
  { time: '23:59', traffic: 150, threats: 2 },
];

const MOCK_DEPARTMENT_RISK = [
  { name: 'Engineering', value: 78, color: '#6366f1' },
  { name: 'Finance', value: 45, color: '#f43f5e' },
  { name: 'Marketing', value: 25, color: '#10b981' },
  { name: 'HR', value: 12, color: '#f59e0b' },
];

const Dashboard: React.FC = () => {
  const metrics: SecurityMetric[] = [
    { name: 'Risk Score', value: 42, change: 12, trend: 'up' },
    { name: 'Blocked Exfiltrations', value: 184, change: 5, trend: 'up' },
    { name: 'Unusual Logins', value: 23, change: 8, trend: 'down' },
    { name: 'Data Ingress', value: 1.2, change: 2, trend: 'up' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => (
          <div key={m.name} className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <span className="text-slate-400 text-sm font-medium">{m.name}</span>
              <div className={`flex items-center text-xs font-bold ${m.trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {m.trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                {m.change}%
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-2">
              {m.name === 'Data Ingress' ? `${m.value}TB` : m.value}
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${m.trend === 'up' ? 'bg-indigo-500' : 'bg-rose-500'}`}
                style={{ width: `${Math.min(100, (m.value / 200) * 100)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 p-6 bg-slate-900/40 border border-slate-800 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-500" />
                Network Traffic vs Threats
              </h3>
              <p className="text-slate-400 text-sm">24-hour comparative analysis</p>
            </div>
            <select className="bg-slate-800 border-none text-xs rounded-lg px-3 py-2 text-slate-300">
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
            </select>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_TIME_DATA}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="traffic" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTraffic)" />
                <Area type="monotone" dataKey="threats" stroke="#f43f5e" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dept Risk */}
        <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-3xl">
          <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            Risk by Department
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_DEPARTMENT_RISK} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={100} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {MOCK_DEPARTMENT_RISK.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Critical Alerts</span>
              <span className="text-white font-bold bg-rose-500/20 px-2 py-0.5 rounded text-rose-400">12</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Total Analyzed</span>
              <span className="text-white font-bold">4.2M</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI News Feed */}
      <div className="p-6 bg-indigo-600/10 border border-indigo-500/20 rounded-3xl relative overflow-hidden group">
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-indigo-500 rounded-2xl shadow-lg shadow-indigo-500/30">
            <Zap className="text-white w-6 h-6" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-white">AI Insider Pattern Detected</h4>
            <p className="text-indigo-300/80 text-sm">A series of low-bandwidth uploads resembling AI-driven "drip" exfiltration was spotted in Finance logs.</p>
          </div>
          <button className="ml-auto px-6 py-2 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-500 transition-all active:scale-95">
            Investigate
          </button>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
          <ShieldAlert className="w-32 h-32 text-indigo-400" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
