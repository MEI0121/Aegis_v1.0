
import React, { useState } from 'react';
import { 
  BarChart3, 
  BrainCircuit, 
  ClipboardList, 
  ShieldAlert,
  Zap,
  Activity,
  TrendingUp,
  ShieldCheck,
  Terminal,
  Copy,
  ExternalLink
} from 'lucide-react';
import { Strategy, WorkspaceTab } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import AgentLiveView from './AgentLiveView';
import ActivityHistoryView from './ActivityHistoryView';
import VaultView from './VaultView';

interface StrategyWorkspaceProps {
  strategy: Strategy;
}

const GROWTH_DATA = [
  { name: 'Mon', value: 3800 },
  { name: 'Tue', value: 3200 },
  { name: 'Wed', value: 2400 },
  { name: 'Thu', value: 2800 },
  { name: 'Fri', value: 2200 },
  { name: 'Sat', value: 2600 },
  { name: 'Sun', value: 3400 },
];

const StrategyWorkspace: React.FC<StrategyWorkspaceProps> = ({ strategy }) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(WorkspaceTab.OVERVIEW);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);

  const tabs = [
    { id: WorkspaceTab.OVERVIEW, name: 'Overview', icon: <BarChart3 size={18} /> },
    { id: WorkspaceTab.AGENT_BRAIN, name: 'Agent Brain', icon: <BrainCircuit size={18} /> },
    { id: WorkspaceTab.AUDIT_LOG, name: 'Audit Log', icon: <ClipboardList size={18} /> },
    { id: WorkspaceTab.VAULT_RISK, name: 'Vault & Risk', icon: <ShieldAlert size={18} /> },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case WorkspaceTab.OVERVIEW:
        return (
          <div className="space-y-10 animate-in fade-in duration-500">
            {/* Header Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { label: 'Net Asset Value (NAV)', value: `$${(strategy.aum / 1000000).toFixed(2)}M`, change: '+1.2%', icon: <Activity className="text-blue-400" size={24} /> },
                { label: 'Cash / Treasury Ratio', value: strategy.cashRatio, change: 'Stable', icon: <TrendingUp className="text-blue-400" size={24} /> },
                { label: 'Sharpe Ratio (Adjusted)', value: strategy.sharpeRatio, change: 'Optimal', icon: <ShieldCheck className="text-blue-400" size={24} /> }
              ].map((stat, i) => (
                <div key={i} className="bg-slate-900 border border-white/5 p-8 rounded-[2rem] shadow-xl group hover:border-blue-500/20 transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-blue-500/10 p-4 rounded-2xl group-hover:scale-110 transition-transform">{stat.icon}</div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${stat.change.includes('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-400'}`}>
                      {stat.change}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">{stat.label}</p>
                    <p className="text-4xl font-mono font-bold text-slate-100">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Chart */}
              <div className="lg:col-span-2 bg-slate-900 border border-white/5 rounded-[2.5rem] p-10 shadow-2xl h-full flex flex-col">
                <div className="flex justify-between items-center mb-10">
                  <h3 className="font-bold text-xl tracking-tight text-slate-100">Performance History</h3>
                  <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
                    {['7D', '30D', '3M'].map(p => (
                      <button key={p} className={`px-4 py-1.5 text-[10px] font-bold rounded-lg ${p === '30D' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500'}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex-1 min-h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={GROWTH_DATA}>
                      <defs>
                        <linearGradient id="workspaceNav" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} dy={10} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }} />
                      <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fill="url(#workspaceNav)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Allocations */}
              <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl flex flex-col">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-8">Asset Allocation</h3>
                <div className="space-y-8 flex-1">
                  {strategy.allocations.map((alloc, idx) => (
                    <div 
                      key={idx} 
                      className={`space-y-4 cursor-pointer p-4 rounded-2xl transition-all ${activeCategoryIndex === idx ? 'bg-white/5 ring-1 ring-white/10 shadow-inner' : 'hover:bg-white/5'}`}
                      onClick={() => setActiveCategoryIndex(idx)}
                    >
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                        <span className={activeCategoryIndex === idx ? 'text-blue-400' : 'text-slate-400'}>{alloc.categoryName}</span>
                        <span className="text-slate-100">{alloc.weight}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-1000 ${activeCategoryIndex === idx ? 'bg-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.6)]' : 'bg-slate-600'}`} style={{ width: `${alloc.weight}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-8 border-t border-white/5">
                  <div className="bg-blue-500/5 border border-blue-500/10 p-5 rounded-3xl flex items-center gap-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-tight">Active Node Status: Optimal</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-black/10">
                <h3 className="font-bold text-xl uppercase tracking-tighter text-slate-100">Holdings: {strategy.allocations[activeCategoryIndex].categoryName}</h3>
                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase">Live Sync</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-500 border-b border-white/5 bg-black/5">
                      <th className="px-10 py-5 text-left font-bold uppercase tracking-widest text-[10px]">Asset</th>
                      <th className="px-6 py-5 text-right font-bold uppercase tracking-widest text-[10px]">Price</th>
                      <th className="px-6 py-5 text-right font-bold uppercase tracking-widest text-[10px]">Value</th>
                      <th className="px-10 py-5 text-right font-bold uppercase tracking-widest text-[10px]">Weight</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {strategy.allocations[activeCategoryIndex].items.map((item, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-all group">
                        <td className="px-10 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-inner">{item.icon}</div>
                            <div>
                              <p className="font-bold text-slate-100 text-lg">{item.symbol}</p>
                              <p className="text-[10px] text-slate-500 uppercase font-bold">{item.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-right font-mono text-slate-400">{item.price}</td>
                        <td className="px-6 py-6 text-right font-mono font-bold text-slate-100">{item.value}</td>
                        <td className="px-10 py-6 text-right font-mono font-bold text-blue-400">{item.weight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case WorkspaceTab.AGENT_BRAIN:
        return <AgentLiveView />;
      case WorkspaceTab.AUDIT_LOG:
        return <ActivityHistoryView currentStrategy={strategy} />;
      case WorkspaceTab.VAULT_RISK:
        return <VaultView currentStrategy={strategy} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Strategy Title Area */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-4">
            <h2 className="text-5xl font-bold tracking-tighter text-slate-100">{strategy.name}</h2>
            <div className="bg-blue-600/10 text-blue-400 px-4 py-1.5 rounded-xl border border-blue-500/20 text-[10px] font-mono font-bold">
              {strategy.contract}
            </div>
          </div>
          <p className="text-slate-400 text-lg max-w-3xl font-medium">{strategy.description}</p>
        </div>
        <div className="flex gap-4">
           <button className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-3 transition-all shadow-xl shadow-blue-600/30">
              <Zap size={18} fill="currentColor" /> Execute Override
           </button>
        </div>
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-[2rem] border border-white/5 backdrop-blur-sm shadow-inner sticky top-2 z-20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] text-sm font-bold transition-all relative ${
              activeTab === tab.id 
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
            }`}
          >
            {tab.icon}
            {tab.name}
            {activeTab === tab.id && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-white rounded-full opacity-30" />
            )}
          </button>
        ))}
      </div>

      {/* Workspace Tab Content */}
      <div className="mt-8">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default StrategyWorkspace;
