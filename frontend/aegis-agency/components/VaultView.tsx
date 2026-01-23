
import React, { useState } from 'react';
import { 
  Wallet, 
  ShieldCheck, 
  Lock, 
  Unlock,
  ArrowUpCircle, 
  Database, 
  ChevronLeft, 
  Shield, 
  AlertTriangle,
  Zap
} from 'lucide-react';
import { Strategy } from '../types';

interface VaultViewProps {
  currentStrategy: Strategy;
}

const VaultView: React.FC<VaultViewProps> = ({ currentStrategy }) => {
  const [isLocked, setIsLocked] = useState(true);
  const [constraints, setConstraints] = useState({
    maxSingleTx: '50,000',
    waitInterval: '4 Hours',
    dailyCap: '500,000'
  });

  const handleToggleLock = () => {
    if (isLocked) {
      if (window.confirm("Unlock Constraints? Modifications require a 24-hour timelock delay before taking effect on-chain.")) {
        setIsLocked(false);
      }
    } else {
      setIsLocked(true);
    }
  };

  const handlePropose = () => {
    alert("Parameter update proposal submitted to multi-sig. Changes will become effective in 24 hours.");
    setIsLocked(true);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-2xl uppercase tracking-tighter">x402 Execution Constraints</h3>
              <button 
                onClick={handleToggleLock}
                className={`p-2 rounded-xl transition-all group relative ${isLocked ? 'text-slate-500 hover:text-blue-400' : 'text-blue-400 bg-blue-500/10'}`}
              >
                {isLocked ? <Lock size={24} /> : <Unlock size={24} />}
                <div className="absolute right-0 top-full mt-2 w-48 p-2 bg-slate-800 border border-white/10 rounded-lg text-[10px] text-slate-300 font-bold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-xl">
                  {isLocked ? "Security Lock Active (24h timelock)." : "Constraint editing active."}
                </div>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mb-10 tracking-tight">
              Contract-level safety limits. Strategy parameters like stop-loss are managed in Agent Brain.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { id: 'maxSingleTx', label: 'Max Single Tx', value: constraints.maxSingleTx, icon: ArrowUpCircle, prefix: '$' },
                { id: 'waitInterval', label: 'Wait Interval', value: constraints.waitInterval, icon: Lock, prefix: '' },
                { id: 'dailyCap', label: 'Daily Cap', value: constraints.dailyCap, icon: Database, prefix: '$' },
              ].map((item, idx) => (
                <div key={idx} className={`p-8 rounded-3xl space-y-4 shadow-inner transition-all group ${isLocked ? 'bg-black/20 border-white/5 hover:border-blue-500/20' : 'bg-slate-800/50 border-blue-500/30 ring-1 ring-blue-500/10'}`}>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${isLocked ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'}`}>
                    <item.icon size={28} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">{item.label}</p>
                    {isLocked ? (
                      <p className="text-2xl font-mono font-bold text-slate-100">{item.prefix}{item.value}</p>
                    ) : (
                      <div className="relative">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xl font-mono font-bold text-blue-400">{item.prefix}</span>
                        <input 
                          type="text" 
                          defaultValue={item.value}
                          className={`bg-transparent border-b border-blue-500/50 focus:border-blue-400 outline-none text-2xl font-mono font-bold text-slate-100 w-full ${item.prefix ? 'pl-5' : ''}`}
                        />
                        <p className="text-[9px] text-amber-500 font-bold uppercase tracking-tighter mt-1 flex items-center gap-1 animate-pulse">
                          <AlertTriangle size={10} /> effective in 24h
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {!isLocked && (
              <div className="mt-10">
                <button onClick={handlePropose} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/30">
                  <Zap size={18} fill="currentColor" /> Propose New Limits
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-800 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform"><ShieldCheck size={120} /></div>
            <h3 className="font-bold text-2xl flex items-center gap-3 mb-6 relative z-10">
              <ShieldCheck size={28} /> Vault Security
            </h3>
            <div className="space-y-4 relative z-10">
              {[
                { label: 'Multi-Sig Threshold', value: '2/3 Auth' },
                { label: 'Emergency Halt', value: 'Enabled', pill: true },
                { label: 'Enclave Status', value: 'Verified' },
              ].map((row, i) => (
                <div key={i} className="flex items-center justify-between text-xs py-3 border-b border-white/10 last:border-0">
                  <span className="font-medium opacity-70 uppercase tracking-widest">{row.label}</span>
                  <span className={`font-bold font-mono ${row.pill ? 'bg-white text-blue-600 px-3 py-1 rounded-full text-[9px]' : ''}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 p-10 rounded-[3rem] shadow-2xl flex flex-col">
            <h3 className="font-bold text-xl mb-10 uppercase tracking-tighter">AUM Fee Tracker</h3>
            <div className="text-center py-10 bg-black/20 rounded-[2.5rem] border border-white/5 mb-8 shadow-inner">
              <p className="text-5xl font-mono font-bold text-blue-400 tracking-tighter">0.043 <span className="text-xs text-slate-500">CRO</span></p>
              <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mt-4">Accrued Performance Fee</p>
            </div>
            <button className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all">
              Withdraw Accrued Yield
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VaultView;
