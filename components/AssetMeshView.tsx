
import React, { useEffect, useState } from 'react';
import { Server, Shield, Database, Cpu, Globe, ArrowLeft, Zap, Network } from 'lucide-react';

interface Node {
  id: string;
  type: 'server' | 'database' | 'gateway' | 'endpoint';
  x: number;
  y: number;
  status: 'normal' | 'alert' | 'breached';
  label: string;
}

interface Edge {
  source: string;
  target: string;
  load: number;
}

const AssetMeshView: React.FC<{ onBack: () => void, theme?: 'dark' | 'light' }> = ({ onBack, theme = 'dark' }) => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  useEffect(() => {
    // Generate mock graph
    const newNodes: Node[] = [
      { id: '1', type: 'gateway', x: 50, y: 50, status: 'normal', label: 'External Gateway' },
      { id: '2', type: 'server', x: 25, y: 30, status: 'alert', label: 'App Cluster A' },
      { id: '3', type: 'server', x: 75, y: 30, status: 'normal', label: 'App Cluster B' },
      { id: '4', type: 'database', x: 50, y: 15, status: 'breached', label: 'Core Finance DB' },
      { id: '5', type: 'endpoint', x: 20, y: 70, status: 'normal', label: 'Analyst Workstation' },
      { id: '6', type: 'endpoint', x: 80, y: 70, status: 'normal', label: 'Finance Desktop' },
    ];

    const newEdges: Edge[] = [
      { source: '1', target: '2', load: 80 },
      { source: '1', target: '3', load: 40 },
      { source: '2', target: '4', load: 95 },
      { source: '3', target: '4', load: 20 },
      { source: '5', target: '1', load: 10 },
      { source: '6', target: '1', load: 15 },
    ];

    setNodes(newNodes);
    setEdges(newEdges);
  }, []);

  const getNodeIcon = (type: Node['type']) => {
    switch (type) {
      case 'server': return <Server className="w-5 h-5" />;
      case 'database': return <Database className="w-5 h-5" />;
      case 'gateway': return <Globe className="w-5 h-5" />;
      default: return <Cpu className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: Node['status']) => {
    switch (status) {
      case 'breached': return 'text-rose-500 bg-rose-500/10 border-rose-500/40 shadow-rose-500/20';
      case 'alert': return 'text-amber-500 bg-amber-500/10 border-amber-500/40 shadow-amber-500/20';
      default: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/40 shadow-emerald-500/20';
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#020617] flex flex-col animate-in fade-in duration-700">
      <div className="p-8 flex items-center justify-between border-b border-slate-800 bg-slate-950/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 bg-slate-900 hover:bg-slate-800 rounded-2xl transition-all text-slate-400 hover:text-white border border-slate-800">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase flex items-center gap-3">
              <Network className="w-6 h-6 text-indigo-500" /> Organizational <span className="text-indigo-500">Asset Mesh</span>
            </h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Live Holographic Network Reconstruction</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
          <Zap className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Active Scanning Environment</span>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:40px_40px]">
        {/* Connection Edges */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {edges.map((edge, i) => {
            const s = nodes.find(n => n.id === edge.source);
            const t = nodes.find(n => n.id === edge.target);
            if (!s || !t) return null;
            return (
              <line 
                key={i}
                x1={`${s.x}%`} y1={`${s.y}%`}
                x2={`${t.x}%`} y2={`${t.y}%`}
                stroke="currentColor"
                strokeWidth={edge.load / 20}
                className="text-slate-800/40"
              />
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map((node) => (
          <div 
            key={node.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 p-4 rounded-3xl border transition-all cursor-pointer group hover:scale-110 active:scale-95 ${getStatusColor(node.status)}`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-current/10">
                {getNodeIcon(node.type)}
              </div>
              <div className="text-left">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60 leading-none mb-1">{node.type}</p>
                <p className="text-xs font-bold whitespace-nowrap text-white">{node.label}</p>
              </div>
            </div>
            {node.status !== 'normal' && (
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-current animate-ping" />
            )}
          </div>
        ))}

        {/* Floating Controls */}
        <div className="absolute bottom-8 right-8 space-y-3">
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl backdrop-blur-xl shadow-2xl">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Legend</h4>
             <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold text-emerald-500">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" /> Secure Node
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-amber-500">
                  <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" /> Anomalous Flux
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-rose-500">
                  <div className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" /> Compromised Entity
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetMeshView;
