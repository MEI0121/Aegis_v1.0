
import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Shield, 
  DollarSign, 
  Zap, 
  Target, 
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Briefcase,
  PieChart,
  Percent,
  SearchCheck
} from 'lucide-react';
import { Strategy } from '../types';
import { AI_STRATEGY_TEMPLATES } from '../constants';

interface LaunchWizardProps {
  onClose: () => void;
  onComplete: (strategy: Strategy) => void;
}

type WizardStep = 1 | 2 | 3 | 4;

const LaunchWizard: React.FC<LaunchWizardProps> = ({ onClose, onComplete }) => {
  const [step, setStep] = useState<WizardStep>(1);
  const [isDeploying, setIsDeploying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    risk: 'Low' as 'Low' | 'High' | 'Speculative',
    mgtFee: '1.0',
    perfFee: '10.0',
    capacity: '1,000,000',
    reserveRatio: '20',
    maxWithdrawRatio: '5',
    selectedTemplateId: AI_STRATEGY_TEMPLATES[1].id // Default to Stablecoin Yield Optimizer
  });

  const nextStep = () => setStep(prev => (prev + 1) as WizardStep);
  const prevStep = () => setStep(prev => (prev - 1) as WizardStep);

  const selectedTemplate = AI_STRATEGY_TEMPLATES.find(t => t.id === formData.selectedTemplateId) || AI_STRATEGY_TEMPLATES[1];

  const handleDeploy = () => {
    setIsDeploying(true);
    let interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          const newStrategy: Strategy = {
            id: `s-${Date.now()}`,
            name: formData.name || 'New Portfolio',
            description: selectedTemplate.description,
            apy: formData.risk === 'Low' ? 8.2 : formData.risk === 'High' ? 24.5 : 55.0,
            risk: formData.risk as any,
            status: 'Pending',
            aum: 0,
            tags: [formData.risk.toUpperCase(), 'AI-MANAGED'],
            hasProposal: false,
            notification: 'Awaiting Platform Audit',
            assets: 'USDC / CRO / ETH',
            trend: [10, 12, 11, 15, 14, 18, 20],
            contract: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
            cashRatio: `${formData.reserveRatio}%`,
            sharpeRatio: 'N/A',
            allocations: [
              {
                categoryName: "Cash / Liquidity",
                weight: 100,
                isHighRisk: false,
                items: [
                  { symbol: 'USDC', name: 'USD Coin', price: '$1.00', change24h: '0%', value: '$0', weight: '100%', icon: '$' }
                ]
              }
            ],
            rules: [
              { id: 'r1', text: `Max Withdraw Ratio: ${formData.maxWithdrawRatio}%`, status: 'passed' },
              { id: 'r2', text: `Reserve Ratio: ${formData.reserveRatio}%`, status: 'passed' }
            ]
          };
          onComplete(newStrategy);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold tracking-tight">Step 1: Identity & Brand</h3>
              <p className="text-sm text-slate-500">Define the visual identity and risk profile of your new portfolio.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Portfolio Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. DeFi Alpha Fund"
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Profile</label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: 'Low', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
                    { id: 'High', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                    { id: 'Speculative', color: 'text-violet-500', bg: 'bg-violet-500/10', border: 'border-violet-500/20' }
                  ].map(r => (
                    <button 
                      key={r.id}
                      onClick={() => setFormData({ ...formData, risk: r.id as any })}
                      className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${
                        formData.risk === r.id 
                          ? `${r.bg} ${r.border} ${r.color} ring-1 ring-offset-2 ring-offset-slate-950 ring-${r.id === 'Low' ? 'emerald' : r.id === 'High' ? 'orange' : 'violet'}-500/50` 
                          : 'bg-slate-900 border-white/5 text-slate-500 hover:bg-slate-800'
                      }`}
                    >
                      <Target size={20} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">{r.id}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold tracking-tight">Step 2: Vault Economics</h3>
              <p className="text-sm text-slate-500">Configure management fees and capital capacity.</p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Management Fee (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={formData.mgtFee}
                    onChange={e => setFormData({ ...formData, mgtFee: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">/ Yr</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Performance Fee (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={formData.perfFee}
                    onChange={e => setFormData({ ...formData, perfFee: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">on Yield</span>
                </div>
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Vault Capacity (USDC)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={formData.capacity}
                    onChange={e => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                  <DollarSign size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold tracking-tight">Step 3: x402 Risk Guardrails</h3>
              <p className="text-sm text-slate-500">Set hard constraints enforced by the Aegis protocol layer.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Reserve Ratio (%)</label>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <input 
                      type="number" 
                      value={formData.reserveRatio}
                      onChange={e => setFormData({ ...formData, reserveRatio: e.target.value })}
                      className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                    <Percent size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  </div>
                  <Lock size={20} className="text-slate-600" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Max Withdraw Ratio (%)</label>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <input 
                      type="number" 
                      value={formData.maxWithdrawRatio}
                      onChange={e => setFormData({ ...formData, maxWithdrawRatio: e.target.value })}
                      className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                    <Percent size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  </div>
                  <Lock size={20} className="text-slate-600" />
                </div>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8 animate-in zoom-in duration-500">
            <div className="text-center space-y-2">
              <h3 className="text-3xl font-bold tracking-tight uppercase">Final Summary</h3>
              <p className="text-sm text-slate-500">Confirm institutional-grade deployment settings.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-white/10 rounded-[2rem] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Briefcase size={18} className="text-blue-400" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Financials</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[8px] text-slate-500 uppercase font-bold">Mgt Fee</p>
                    <p className="text-sm font-mono font-bold text-slate-100">{formData.mgtFee}%</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-slate-500 uppercase font-bold">Perf Fee</p>
                    <p className="text-sm font-mono font-bold text-slate-100">{formData.perfFee}%</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[8px] text-slate-500 uppercase font-bold">Vault Capacity</p>
                    <p className="text-sm font-mono font-bold text-slate-100">${formData.capacity}</p>
                  </div>
                </div>
              </div>
              <div className="bg-slate-900 border border-white/10 rounded-[2rem] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Lock size={18} className="text-emerald-400" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">x402 Guards</span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <p className="text-[8px] text-slate-500 uppercase font-bold">Reserve Ratio</p>
                    <p className="text-xs font-mono font-bold text-emerald-400">{formData.reserveRatio}%</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-[8px] text-slate-500 uppercase font-bold">Max Withdraw</p>
                    <p className="text-xs font-mono font-bold text-emerald-400">{formData.maxWithdrawRatio}%</p>
                  </div>
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 bg-blue-600/5 border border-blue-500/10 rounded-[2rem] p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                    <PieChart size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Autonomous Logic</p>
                    <p className="font-bold text-slate-100">{selectedTemplate.name}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-slate-900 border border-amber-500/20 rounded-2xl">
              <div className="flex items-center gap-3">
                 <Zap size={18} className="text-amber-500" />
                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Gas Estimation (0xMg...888)</span>
              </div>
              <span className="text-sm font-mono font-bold text-amber-500">- 0.05 ETH</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-950 border border-white/10 w-full max-w-xl rounded-[3rem] overflow-hidden shadow-2xl relative flex flex-col min-h-[550px] ring-1 ring-white/10">
        
        {/* Header Progress */}
        <div className="p-8 pb-0 flex items-center justify-between">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'w-8 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'w-3 bg-slate-800'}`} />
            ))}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-10 flex flex-col">
          {isDeploying ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-10 animate-in zoom-in duration-500">
              <div className="relative">
                <div className="w-24 h-24 border-2 border-blue-500/20 rounded-full flex items-center justify-center">
                  <Loader2 className="animate-spin text-blue-500" size={56} strokeWidth={1} />
                </div>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-blue-400">
                  {progress}%
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold tracking-tight">Submitting for Audit</h3>
                <p className="text-slate-400 text-sm max-w-xs leading-relaxed mx-auto">
                  Authorizing manager signature (0xMg...888), pinning x402 vault to Under Review state...
                </p>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden max-w-sm mx-auto">
                <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : (
            <div className="flex-1">
              {renderStep()}
            </div>
          )}
        </div>

        {!isDeploying && (
          <div className="p-8 border-t border-white/5 flex items-center justify-between bg-black/20">
            <button 
              onClick={prevStep}
              disabled={step === 1}
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all ${step === 1 ? 'opacity-0' : 'text-slate-500 hover:text-white'}`}
            >
              <ChevronLeft size={16} /> Back
            </button>
            {step === 4 ? (
              <div className="flex flex-col items-end gap-3">
                <p className="text-[10px] text-slate-500 font-medium italic">
                  Once submitted, the platform will verify your AI logic and x402 constraints within 24 hours.
                </p>
                <button 
                  onClick={handleDeploy}
                  className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center gap-3 transition-all shadow-xl shadow-blue-600/30 active:scale-95"
                >
                  <SearchCheck size={18} /> Submit Portfolio for Audit
                </button>
              </div>
            ) : (
              <button 
                onClick={nextStep}
                disabled={step === 1 && !formData.name}
                className="px-10 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center gap-3 transition-all disabled:opacity-30"
              >
                Continue <ChevronRight size={18} />
              </button>
            )}
          </div>
        )}
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default LaunchWizard;
