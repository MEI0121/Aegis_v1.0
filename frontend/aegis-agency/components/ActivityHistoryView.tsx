
import React, { useState } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  Zap, 
  ExternalLink, 
  Filter, 
  Download, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  DollarSign
} from 'lucide-react';
import { Strategy } from '../types';

type EventType = 'REBALANCE' | 'RISK_REJECTION' | 'FEE_DISTRIB' | 'STRATEGY_SYNC';

interface AuditLog {
  id: string;
  time: string;
  type: EventType;
  action: string;
  logic: string;
  value: string;
  status: 'PASSED' | 'BLOCKED' | 'AUTO-APPROVED';
  blockReason?: string;
  hash?: string;
}

const MOCK_LOGS: AuditLog[] = [
  { id: 'l1', time: '10 min ago', type: 'REBALANCE', action: 'Swap WBTC → USDC', logic: 'Sentiment (0.85) > Threshold. Profit taking.', value: '$12,500', status: 'PASSED', hash: '0x71...8a' },
  { id: 'l2', time: '2 hours ago', type: 'RISK_REJECTION', action: 'Attempted: Buy PEPE', logic: 'Social Momentum spiked. Aggressive entry.', value: '$60,000', status: 'BLOCKED', blockReason: 'MAX SINGLE TX: Attempted $60k exceeds vault limit of $50k.' },
  { id: 'l3', time: '1 day ago', type: 'FEE_DISTRIB', action: 'Performance Fee Payout', logic: 'High-watermark reached ($1.05 NAV).', value: '+ 450 CRO', status: 'AUTO-APPROVED', hash: '0x8b...22' },
  { id: 'l4', time: '2 days ago', type: 'REBALANCE', action: 'Move USDC → Tectonic', logic: 'Liquidity yield delta (+0.4%) detected.', value: '$200,000', status: 'PASSED', hash: '0xfe...12' },
  { id: 'l5', time: '3 days ago', type: 'STRATEGY_SYNC', action: 'Oracle Update: WBTC/USD', logic: 'Chainlink heartbeat sync.', value: '--', status: 'PASSED', hash: '0xda...99' }
];

interface ActivityHistoryViewProps {
  currentStrategy: Strategy;
}

const ActivityHistoryView: React.FC<ActivityHistoryViewProps> = ({ currentStrategy }) => {
  const [filterType, setFilterType] = useState<string>('All Events');

  const filteredLogs = MOCK_LOGS.filter(log => {
    if (filterType === 'All Events') return true;
    if (filterType === 'Trades Only' && log.type === 'REBALANCE') return true;
    if (filterType === 'Risk Blocks' && log.type === 'RISK_REJECTION') return true;
    if (filterType === 'Fees' && log.type === 'FEE_DISTRIB') return true;
    return false;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: '24h Activity', value: '12 Executed', color: 'text-blue-400', icon: Activity },
          { label: 'Success Rate', value: '92%', color: 'text-emerald-400', icon: CheckCircle2 },
          { label: 'Gas Spent', value: '$14.50', color: 'text-slate-100', icon: DollarSign },
          { label: 'Risk Blocks', value: '1 Event', color: 'text-rose-500', icon: ShieldAlert }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-white/5 p-6 rounded-[2rem] flex items-center gap-5 shadow-xl">
            <div className={`p-4 rounded-2xl bg-white/5 ${stat.color} shadow-inner`}><stat.icon size={24} /></div>
            <div>
              <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-1">{stat.label}</p>
              <p className={`text-2xl font-mono font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between bg-slate-900/50 p-4 rounded-2xl border border-white/5">
        <div className="flex items-center gap-4">
          <Filter size={16} className="text-slate-500" />
          <div className="flex gap-2">
            {['All Events', 'Trades Only', 'Risk Blocks', 'Fees'].map(f => (
              <button key={f} onClick={() => setFilterType(f)} className={`px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${filterType === f ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>{f}</button>
            ))}
          </div>
        </div>
        <button className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-white uppercase transition-all tracking-widest"><Download size={14} /> Export CSV</button>
      </div>

      <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-500 text-left border-b border-white/5 bg-black/20">
                <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px]">Time</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px]">Type</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px]">Action & Logic</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Value</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-center">x402 Status</th>
                <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-10 py-8 text-xs text-slate-400 font-medium whitespace-nowrap"><Clock size={12} className="inline mr-2 opacity-50" /> {log.time}</td>
                  <td className="px-6 py-8">
                    <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-lg ${
                      log.type === 'REBALANCE' ? 'text-emerald-500 bg-emerald-500/10' : 
                      log.type === 'RISK_REJECTION' ? 'text-rose-500 bg-rose-500/10' : 'text-blue-500 bg-blue-500/10'
                    }`}>{log.type.replace('_', ' ')}</span>
                  </td>
                  <td className="px-6 py-8">
                    <p className="font-bold text-slate-100 text-base">{log.action}</p>
                    <p className="text-[10px] text-slate-500 font-medium italic opacity-80 mt-1">{log.logic}</p>
                  </td>
                  <td className="px-6 py-8 text-right font-mono font-bold text-slate-100">{log.value}</td>
                  <td className="px-6 py-8 text-center">
                    <div className="flex flex-col items-center gap-1 group/risk">
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-bold uppercase tracking-widest ${
                        log.status === 'PASSED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                        log.status === 'BLOCKED' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      }`}>
                        {log.status === 'PASSED' ? <ShieldCheck size={12} /> : log.status === 'BLOCKED' ? <ShieldAlert size={12} /> : <Zap size={12} />} {log.status}
                      </div>
                      {log.blockReason && <div className="text-[8px] font-bold text-rose-400 opacity-0 group-hover/risk:opacity-100 transition-opacity uppercase">{log.blockReason.split(':')[0]}</div>}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right font-mono text-xs text-blue-400">{log.hash || <span className="text-slate-700 italic">--</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ActivityHistoryView;
