
import React, { useState } from 'react';
import { ThreatEvent } from '../types';
import { AlertCircle, Shield, Clock, ExternalLink, Filter, Download } from 'lucide-react';

const MOCK_EVENTS: ThreatEvent[] = [
  {
    id: 'TH-001',
    timestamp: '2024-05-12 14:23:11',
    source: '192.168.1.104 (j_doe_finance)',
    destination: '45.12.33.22 (Unauthorized Cloud)',
    type: 'Exfiltration',
    severity: 'Critical',
    description: 'Bulk download of 4.2GB encrypted database records outside normal hours.',
    status: 'Open',
    confidence: 94
  },
  {
    id: 'TH-002',
    timestamp: '2024-05-12 15:45:02',
    source: 'AI-Copilot-Node-02',
    destination: 'Internal Prompt Cache',
    type: 'AI-Anomally',
    severity: 'High',
    description: 'Detected recursive prompt injection attempt targeting internal PII datasets.',
    status: 'Investigating',
    confidence: 82
  },
  {
    id: 'TH-003',
    timestamp: '2024-05-12 16:12:33',
    source: 'm_smith_eng',
    destination: 'USB-Disk-SATA-04',
    type: 'Insider',
    severity: 'Medium',
    description: 'Multiple small-file writes to external storage device totaling 500MB.',
    status: 'Mitigated',
    confidence: 65
  }
];

const ThreatExplorer: React.FC = () => {
  const [filter, setFilter] = useState('All');

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-2">
          {['All', 'Exfiltration', 'AI-Anomally', 'Insider'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === f ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-slate-300 rounded-xl border border-slate-800 hover:bg-slate-800 transition-colors text-sm">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors text-sm">
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden backdrop-blur-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/80 border-b border-slate-800">
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Incident</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Source / Destination</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Severity</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {MOCK_EVENTS.filter(e => filter === 'All' || e.type === filter).map((event) => (
              <tr key={event.id} className="group hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-start gap-4">
                    <div className={`p-2 rounded-lg ${getSeverityStyle(event.severity)}`}>
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{event.type}</p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> {event.timestamp}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="space-y-1">
                    <p className="text-sm font-mono text-slate-300 truncate max-w-[200px]">{event.source}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-[1px] bg-slate-700"></div>
                      <p className="text-xs font-mono text-rose-400 truncate max-w-[200px]">{event.destination}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${getSeverityStyle(event.severity)}`}>
                    {event.severity}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${event.status === 'Open' ? 'bg-rose-500 animate-pulse' : event.status === 'Mitigated' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                    <span className="text-sm text-slate-300">{event.status}</span>
                  </div>
                </td>
                <td className="px-6 py-5 text-right">
                  <button className="p-2 text-slate-500 hover:text-white transition-colors">
                    <ExternalLink className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Network Visualization Mock */}
      <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-3xl h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="grid grid-cols-12 h-full w-full">
            {Array.from({ length: 144 }).map((_, i) => (
              <div key={i} className="border border-slate-700/30"></div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-center">
          <div className="relative inline-block mb-6">
            <Shield className="w-20 h-20 text-indigo-500/50" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-4 h-4 bg-rose-500 rounded-full animate-ping"></div>
            </div>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Live Attack Graph</h3>
          <p className="text-slate-400 max-w-md mx-auto">Real-time visualization of data flows and identified threat nodes across your global infrastructure.</p>
        </div>
      </div>
    </div>
  );
};

export default ThreatExplorer;
