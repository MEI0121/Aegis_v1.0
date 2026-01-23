
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  LayoutGrid, 
  Check, 
  Bell, 
  AlertTriangle, 
  ShieldCheck,
  Clock,
  ArrowRight,
  ClipboardCheck,
  BrainCircuit,
  TrendingUp,
  SearchCheck,
  Wallet,
  FileText,
  Loader2,
  CheckCircle2,
  XCircle,
  Fingerprint
} from 'lucide-react';
import { DashboardTab, DashboardSubTab, Strategy } from '../types';
import LaunchWizard from './LaunchWizard';

interface DashboardProps {
  strategies: Strategy[];
  onSelectStrategy: (id: string) => void;
  setActiveTab: (tab: DashboardTab) => void;
  onAddPortfolio: (portfolio: Strategy) => void;
  activeSubTab: DashboardSubTab;
  onSubTabChange: (subTab: DashboardSubTab) => void;
}

const Sparkline: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const width = 100;
  const height = 30;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((val, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((val - min) / range) * height
  }));
  const d = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const StrategyCard: React.FC<{ 
  strategy: Strategy; 
  onSelect: () => void;
}> = ({ strategy, onSelect }) => {
  const isPending = strategy.hasProposal;
  
  return (
    <div 
      onClick={onSelect}
      className={`bg-slate-900 border ${
        isPending ? 'border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]' : 'border-white/5'
      } rounded-3xl overflow-hidden flex flex-col hover:border-blue-500/30 hover:bg-slate-800/50 transition-all group cursor-pointer h-full relative animate-in zoom-in duration-500`}
    >
      <div className="p-6 flex-1 space-y-5">
        <div className="flex justify-between items-start">
          <div className="flex flex-wrap gap-1.5">
            {strategy.tags.map((tag: string, i: number) => (
              <span key={i} className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                tag.includes('LOW') ? 'bg-emerald-500/10 text-emerald-500' :
                tag.includes('HIGH') ? 'bg-orange-500/10 text-orange-500' :
                tag.includes('SPECULATIVE') ? 'bg-violet-500/10 text-violet-500' : 'bg-slate-800 text-slate-400'
              }`}>
                {tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${strategy.status === 'Running' ? 'bg-emerald-500 animate-pulse' : strategy.status === 'Paused' ? 'bg-slate-600' : 'bg-orange-500'}`} />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{strategy.status}</span>
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors truncate">{strategy.name}</h3>
          <p className="text-[11px] font-mono text-slate-500 mt-1 uppercase tracking-wider opacity-60">{strategy.assets}</p>
        </div>

        <div className="flex justify-between items-end pt-4">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Est. APY</p>
            <p className={`text-2xl font-mono font-bold ${strategy.apy < 0 ? 'text-rose-500' : 'text-emerald-400'}`}>
              {strategy.apy > 0 ? '+' : ''}{strategy.apy}%
            </p>
          </div>
          <div className="opacity-60 group-hover:opacity-100 transition-opacity">
            <Sparkline data={strategy.trend} color={strategy.apy < 0 ? '#f43f5e' : '#10b981'} />
          </div>
        </div>
      </div>

      <div className={`w-full py-3.5 px-6 flex items-center justify-between text-[11px] font-bold uppercase tracking-tight transition-all border-t border-white/5 ${
          isPending 
            ? 'bg-blue-600/10 text-blue-400' 
            : strategy.status === 'Attention' 
              ? 'bg-orange-500/10 text-orange-400'
              : 'bg-white/5 text-slate-500'
      }`}>
        <div className="flex items-center gap-2">
          {isPending ? (
            <Bell size={14} className="animate-bounce text-blue-400" />
          ) : strategy.status === 'Attention' ? (
            <AlertTriangle size={14} className="animate-pulse" />
          ) : (
            <ShieldCheck size={14} />
          )}
          {strategy.notification}
        </div>
        {strategy.expiry && <span>{strategy.expiry}</span>}
      </div>
    </div>
  );
};

// FULL L2 APPROVAL VIEW COMPONENT
const PendingApprovalsQueue: React.FC<{ strategies: Strategy[] }> = ({ strategies }) => {
  const [proposals, setProposals] = useState(strategies.filter(s => s.hasProposal));
  const [stage, setStage] = useState<'LIST' | 'REVIEW' | 'SIGNING' | 'SIMULATING' | 'RESULT'>('LIST');
  const [selected, setSelected] = useState<Strategy | null>(null);
  const [outcome, setOutcome] = useState<'SUCCESS' | 'FAIL'>('SUCCESS');
  const [simStep, setSimStep] = useState(0);

  const simSteps = ["TEE Signature Auth", "x402 Limit Check", "Cronos Fork Simulation", "Safety Check Finalized"];

  const handleReview = (s: Strategy) => {
    setSelected(s);
    setStage('REVIEW');
  };

  const handleApprove = () => {
    setStage('SIGNING');
    setTimeout(() => {
      setStage('SIMULATING');
      let interval = setInterval(() => {
        setSimStep(p => {
          if (p >= simSteps.length - 1) {
            clearInterval(interval);
            setTimeout(() => {
              setOutcome(selected?.id === 's1' ? 'SUCCESS' : 'FAIL');
              setStage('RESULT');
            }, 800);
            return p;
          }
          return p + 1;
        });
      }, 800);
    }, 1500);
  };

  const handleClose = () => {
    if (outcome === 'SUCCESS' && selected) {
      setProposals(prev => prev.filter(p => p.id !== selected.id));
    }
    setStage('LIST');
    setSimStep(0);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 min-h-[500px]">
      {stage === 'LIST' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Audit Placeholder */}
          <div className="bg-slate-900/40 border border-dashed border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[280px]">
             <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20">
               <SearchCheck className="text-amber-500" size={24} />
             </div>
             <div>
               <h4 className="font-bold text-slate-200">Awaiting Platform Audit</h4>
               <p className="text-[10px] text-slate-500 uppercase font-bold mt-1 tracking-widest">New Portfolio Verifications</p>
             </div>
             <div className="bg-black/20 p-3 rounded-xl border border-white/5 w-full text-xs font-mono text-slate-400">
               ID: #NODE-8821 | Status: Enclave Scan
             </div>
          </div>

          {proposals.map(s => (
            <div key={s.id} className="bg-slate-900 border border-white/5 rounded-2xl p-6 space-y-6 group hover:border-blue-500/30 transition-all shadow-xl relative overflow-hidden">
               <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full text-[10px] font-bold border border-blue-500/20">
                  <BrainCircuit size={10} /> PENDING_REVIEW
                </div>
               <div>
                  <h3 className="text-xl font-bold pr-16">{s.name}</h3>
                  <span className={`text-[10px] font-bold uppercase ${s.risk === 'Low' ? 'text-emerald-500' : 'text-rose-500'}`}>{s.risk} Risk</span>
               </div>
               <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                 <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Proposed Transaction</p>
                 <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-lg">{s.assets.split(' / ')[0]} / USDC</span>
                    <span className="text-emerald-400 text-xs font-bold uppercase flex items-center gap-1"><TrendingUp size={12}/> Rebalance</span>
                 </div>
               </div>
               <button 
                onClick={() => handleReview(s)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 group"
               >
                 Start Review <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
               </button>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Review Modal Integration */}
      {stage !== 'LIST' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-slate-950 border border-white/10 w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[600px] ring-1 ring-white/10">
            {/* Left: Logic */}
            <div className="flex-1 bg-slate-900/40 p-10 border-r border-white/10 flex flex-col">
               <div className="flex items-center gap-3 mb-10">
                  <BrainCircuit className="text-blue-400" size={28} />
                  <h4 className="font-bold text-xl">Agent Reasoning</h4>
               </div>
               <div className="flex-1 space-y-6">
                 <div className="bg-white/5 border border-white/10 rounded-3xl p-6 italic text-sm text-slate-300 leading-relaxed">
                    "Detected upward momentum in funding rates. Capturing 40bps yield delta via VVS rebalancing. Safety guards synced."
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-3">
                       <ShieldCheck className="text-emerald-500" size={16} />
                       <span className="text-[10px] font-bold text-slate-400 uppercase">x402 Whitelist: OK</span>
                    </div>
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-3">
                       <ShieldCheck className="text-emerald-500" size={16} />
                       <span className="text-[10px] font-bold text-slate-400 uppercase">Oracle: SYNCED</span>
                    </div>
                 </div>
               </div>
               <div className="mt-8 text-[10px] font-mono text-slate-600 border-t border-white/5 pt-6">
                 NODE_ID: #AEGIS-X77 | EXPIRES: 00:12:45
               </div>
            </div>

            {/* Right: Actions */}
            <div className="flex-1 p-10 flex flex-col bg-slate-950 relative overflow-hidden">
              {stage === 'REVIEW' && (
                <div className="h-full flex flex-col animate-in slide-in-from-right duration-500">
                  <h4 className="text-xl font-bold mb-10 flex items-center gap-2"><Clock className="text-blue-400" /> Settlement Check</h4>
                  <div className="space-y-6 flex-1">
                    <div className="p-6 bg-white/5 border border-white/5 rounded-3xl">
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">x402 Reward Voucher</p>
                       <p className="text-3xl font-mono font-bold">12.50 <span className="text-xs text-blue-400">X-CREDITS</span></p>
                    </div>
                    <div className="p-6 bg-blue-500/5 border border-blue-500/20 rounded-3xl">
                       <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Transaction Value</p>
                       <p className="text-3xl font-mono font-bold text-slate-100">$450,000 <span className="text-xs text-slate-500 uppercase">USDC</span></p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-auto">
                    <button onClick={() => setStage('LIST')} className="py-4 bg-white/5 border border-white/10 rounded-2xl font-bold text-slate-400">Cancel</button>
                    <button onClick={handleApprove} className="py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-600/30">Authorize & Sign</button>
                  </div>
                </div>
              )}

              {stage === 'SIGNING' && (
                <div className="h-full flex flex-col items-center justify-center space-y-8 animate-in zoom-in duration-500">
                  <div className="w-24 h-24 border-4 border-dashed border-blue-500/30 rounded-full flex items-center justify-center animate-spin-slow">
                    <Fingerprint className="text-blue-400" size={40} />
                  </div>
                  <p className="text-lg font-bold">Requesting Multi-Sig...</p>
                  <p className="text-slate-500 text-sm">Please sign the executive voucher in your wallet.</p>
                </div>
              )}

              {stage === 'SIMULATING' && (
                <div className="h-full flex flex-col items-center justify-center space-y-10 animate-in fade-in duration-500">
                  <Loader2 className="animate-spin text-blue-500" size={64} strokeWidth={1}/>
                  <div className="w-full max-w-xs space-y-3">
                    {simSteps.map((s, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${simStep >= i ? 'bg-emerald-500' : 'bg-slate-800'}`} />
                        <span className={`text-xs font-mono uppercase ${simStep >= i ? 'text-slate-100' : 'text-slate-600'}`}>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stage === 'RESULT' && (
                <div className="h-full flex flex-col items-center justify-center space-y-8 animate-in zoom-in duration-500 text-center">
                  {outcome === 'SUCCESS' ? (
                    <>
                      <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 shadow-[0_0_50px_-10px_rgba(16,185,129,0.3)]">
                        <CheckCircle2 size={48} className="text-emerald-500" />
                      </div>
                      <h3 className="text-2xl font-bold">Settlement Broadcasted</h3>
                      <div className="bg-black/20 p-4 rounded-xl border border-white/5 font-mono text-[10px] text-slate-500 w-full text-left space-y-1">
                        <p>BLOCK: #45,201,882</p>
                        <p>HASH: 0xae83...f12c</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 shadow-[0_0_50px_-10px_rgba(244,63,94,0.3)]">
                        <XCircle size={48} className="text-rose-500" />
                      </div>
                      <h3 className="text-2xl font-bold">Execution Failed</h3>
                      <p className="text-sm text-slate-400">Safety circuit triggered. Market slippage exceeded 0.5% tolerance.</p>
                    </>
                  )}
                  <button onClick={handleClose} className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl font-bold mt-auto">Return to Queue</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      `}</style>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ strategies, onSelectStrategy, setActiveTab, onAddPortfolio, activeSubTab, onSubTabChange }) => {
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  const liveStrategies = strategies.filter(s => s.status !== 'Pending');

  return (
    <div className="space-y-12 animate-in fade-in duration-700 relative pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-6xl font-bold tracking-tighter text-slate-100 uppercase">Dashboard</h2>
          <p className="text-slate-400 mt-5 text-xl font-medium max-w-xl leading-relaxed">
            Autonomous Asset Control. Monitor live strategy nodes and settle pending AI rebalance requests.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="bg-slate-900 px-8 py-4 rounded-[2rem] border border-white/10 flex items-center gap-4 shadow-xl">
             <LayoutGrid className="text-blue-500" size={24} />
             <span className="text-sm font-bold uppercase tracking-widest text-slate-400">{liveStrategies.length} Active Nodes</span>
           </div>
        </div>
      </div>

      {/* Level 2 Sub-Tabs */}
      <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-[2rem] border border-white/5 backdrop-blur-sm shadow-inner sticky top-2 z-20">
        <button
          onClick={() => onSubTabChange(DashboardSubTab.PORTFOLIO_VIEW)}
          className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] text-sm font-bold transition-all relative ${
            activeSubTab === DashboardSubTab.PORTFOLIO_VIEW 
              ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
        >
          <LayoutGrid size={18} /> Portfolio View
        </button>
        <button
          onClick={() => onSubTabChange(DashboardSubTab.PENDING_APPROVALS)}
          className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] text-sm font-bold transition-all relative ${
            activeSubTab === DashboardSubTab.PENDING_APPROVALS 
              ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
        >
          <ClipboardCheck size={18} /> Pending Approvals
          {strategies.some(s => s.hasProposal) && (
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_5px_red]" />
          )}
        </button>
      </div>

      <div className="mt-8">
        {activeSubTab === DashboardSubTab.PORTFOLIO_VIEW ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {liveStrategies.map((strategy) => (
              <StrategyCard 
                key={strategy.id} 
                strategy={strategy} 
                onSelect={() => onSelectStrategy(strategy.id)}
              />
            ))}

            <div 
              onClick={() => setIsWizardOpen(true)}
              className="bg-slate-900/30 border-2 border-dashed border-white/5 rounded-[3rem] p-12 flex flex-col items-center justify-center text-center group hover:bg-white/5 hover:border-blue-500/20 transition-all cursor-pointer min-h-[300px]"
            >
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                <Plus className="text-slate-500 group-hover:text-blue-400" size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-300">Launch New Portfolio</h3>
              <p className="text-sm text-slate-500 mt-3 max-w-[240px] leading-relaxed font-medium">Initialize a specialized AI strategy node from the marketplace.</p>
            </div>
          </div>
        ) : (
          <PendingApprovalsQueue strategies={strategies} />
        )}
      </div>

      <div className="mt-16 flex items-center justify-center">
        <div className="bg-blue-500/5 border border-blue-500/10 px-8 py-4 rounded-full flex items-center gap-4 shadow-2xl backdrop-blur-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
          <p className="text-[12px] font-bold text-blue-400 uppercase tracking-widest">
            Aegis Intel Sync — Validating {strategies.length} Managed Asset Nodes
          </p>
        </div>
      </div>

      {isWizardOpen && (
        <LaunchWizard 
          onClose={() => setIsWizardOpen(false)} 
          onComplete={(newStrat) => {
            onAddPortfolio(newStrat);
            setIsWizardOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
