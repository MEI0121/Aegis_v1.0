
import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  ShieldCheck, 
  ArrowRight, 
  Wallet, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Info,
  Clock,
  History,
  Fingerprint,
  SearchCheck
} from 'lucide-react';
import { MOCK_STRATEGIES } from '../constants';

type ApprovalStage = 'LIST' | 'REVIEW_MODAL' | 'SIGNING' | 'SIMULATING' | 'RESULT_MODAL';
type SimulationOutcome = 'SUCCESS' | 'SIM_FAIL';

const ApprovalView: React.FC = () => {
  const [pendingProposals, setPendingProposals] = useState(
    MOCK_STRATEGIES.filter(s => s.hasProposal)
  );
  
  const [stage, setStage] = useState<ApprovalStage>('LIST');
  const [selectedStrategy, setSelectedStrategy] = useState<any>(null);
  const [outcome, setOutcome] = useState<SimulationOutcome | null>(null);
  const [currentSimStep, setCurrentSimStep] = useState(0);
  const [isWalletActionComplete, setIsWalletActionComplete] = useState(false);

  const simulationSteps = [
    "Verifying Signatures via MetaMask/TEE",
    "Checking x402 Daily Spending Limits",
    "Forking Cronos Mainnet for Dry-Run",
    "Simulating Market Impact & Liquidity",
    "Final Compliance Rule Check"
  ];

  const handleOpenReview = (strat: any) => {
    setSelectedStrategy(strat);
    setStage('REVIEW_MODAL');
    setIsWalletActionComplete(false);
  };

  const handleManualReject = () => {
    if (selectedStrategy) {
      setPendingProposals(prev => prev.filter(p => p.id !== selectedStrategy.id));
    }
    setStage('LIST');
    setSelectedStrategy(null);
  };

  const handleApproveAndSign = () => {
    setStage('SIGNING');
    
    // Simulate wallet interaction (MetaMask/Rabby pop-up)
    setTimeout(() => {
      setIsWalletActionComplete(true);
      // Brief pause to show the checkmark before morphing to simulation
      setTimeout(() => {
        setStage('SIMULATING');
        setCurrentSimStep(0);
        const result: SimulationOutcome = selectedStrategy.id === 's1' ? 'SUCCESS' : 'SIM_FAIL';
        setOutcome(result);
      }, 1000);
    }, 2000);
  };

  useEffect(() => {
    if (stage === 'SIMULATING') {
      const interval = setInterval(() => {
        setCurrentSimStep(prev => {
          if (prev >= simulationSteps.length - 1) {
            clearInterval(interval);
            setTimeout(() => setStage('RESULT_MODAL'), 800);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [stage]);

  const handleCloseFlow = () => {
    if (selectedStrategy) {
      setPendingProposals(prev => prev.filter(p => p.id !== selectedStrategy.id));
    }
    setStage('LIST');
    setSelectedStrategy(null);
    setOutcome(null);
  };

  return (
    <div className="space-y-8">
      {stage === 'LIST' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Authorization Queue</h2>
              <p className="text-slate-400 mt-1">Pending AI proposals requiring manager signature and market validation.</p>
            </div>
            <div className="hidden md:flex bg-slate-900 px-4 py-2 rounded-xl border border-white/5 text-[10px] font-mono text-slate-500 items-center gap-2">
              <History size={14} /> SYSTEM_STATUS: ONLINE_SYNC
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Platform Audit Placeholder */}
            <div className="bg-slate-900/40 border border-dashed border-white/10 rounded-2xl p-6 relative flex flex-col items-center justify-center text-center space-y-4 min-h-[280px]">
              <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20">
                <SearchCheck className="text-amber-500" size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-200">Awaiting Platform Audit</h4>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">New Portfolio Submissions</p>
              </div>
              <div className="bg-black/20 rounded-xl p-3 border border-white/5 w-full">
                <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Queue Status</p>
                <p className="text-xs font-mono text-slate-400">1 Portfolio / 0 Logic Revisions</p>
              </div>
              <button className="text-[10px] font-bold text-blue-400 uppercase tracking-widest hover:underline">
                View Verification Protocol
              </button>
            </div>

            {pendingProposals.map((strat) => (
              <div key={strat.id} className="bg-slate-900 border border-white/5 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500/30 transition-all shadow-xl">
                <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full text-[10px] font-bold animate-pulse border border-blue-500/20">
                  <BrainCircuit size={10} /> PENDING_REVIEW
                </div>
                
                <h3 className="text-xl font-bold mb-2 pr-20">{strat.name}</h3>
                <div className="flex gap-2 mb-4">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-bold tracking-tighter ${
                    strat.risk === 'Low' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                  }`}>
                    {strat.risk} Risk
                  </span>
                </div>

                <div className="bg-black/20 rounded-xl p-4 mb-6 border border-white/5">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Proposed Transaction</p>
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-lg">
                      {strat.id === 's1' ? 'WBTC / USDC' : strat.id === 's2' ? 'ETH / CRO' : 'DOGE / ELON'}
                    </span>
                    <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                      <TrendingUp size={12} /> Rebalance
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => handleOpenReview(strat)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 group"
                >
                  Start Review <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Flow Overlay (Stage-persistent modal) */}
      {(stage !== 'LIST') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-950 border border-white/10 w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[600px] ring-1 ring-white/10 relative">
            
            {/* Common Left Panel: AI Insight */}
            <div className="flex-1 bg-slate-900/40 p-10 border-r border-white/10 flex flex-col">
              <div className="flex items-center gap-3 mb-10">
                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-inner">
                  <BrainCircuit className="text-blue-400" size={28} />
                </div>
                <div>
                  <h4 className="font-bold text-xl tracking-tight">Agent Reasoning</h4>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Node Identity: #AEGIS-77</p>
                </div>
              </div>

              <div className="flex-1 space-y-8 overflow-y-auto pr-2 custom-scrollbar">
                <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-4 shadow-xl">
                  <p className="text-sm text-slate-200 leading-relaxed italic font-medium opacity-90">
                    {selectedStrategy?.id === 's1' && "\"Capturing 40bps yield delta identified in the VVS liquidity pool. High confidence execution recommended.\""}
                    {selectedStrategy?.id === 's2' && "\"Detected upward momentum in ETH funding rates. Proposing leverage expansion to 3x to capture spot-perp arbitrage delta.\""}
                    {selectedStrategy?.id === 's3' && "\"Social sentiment for Meme tokens has spiked. Proposing small allocation to high-volatility pairs for alpha capture.\""}
                  </p>
                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Proposed Asset</p>
                      <p className="text-xl font-mono font-bold text-slate-100">
                        {selectedStrategy?.id === 's1' ? '1.25 WBTC' : selectedStrategy?.id === 's2' ? '50 ETH' : '1.2M DOGE'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Fee Tier</p>
                      <p className="text-xl font-mono font-bold text-blue-400">0.10%</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Pre-Execution Safety</h5>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-center gap-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                      <div className="p-1.5 bg-emerald-500/20 rounded-full">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      </div>
                      <span className="text-xs text-slate-300 font-bold uppercase tracking-tighter">Rule 402: WHitelisted Asset</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                      <div className="p-1.5 bg-emerald-500/20 rounded-full">
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      </div>
                      <span className="text-xs text-slate-300 font-bold uppercase tracking-tighter">Oracle Status: Synchronized</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-600 font-mono mt-8 flex items-center gap-2 border-t border-white/5 pt-6">
                <Clock size={12} /> SESSION_EXPIRES: 00:08:42
              </div>
            </div>

            {/* Right Panel: Interactive Logic and Transitioning Content */}
            <div className="flex-1 p-10 flex flex-col bg-slate-950 relative overflow-hidden">
              
              {/* STAGE: Initial Review */}
              {stage === 'REVIEW_MODAL' && (
                <div className="flex flex-col h-full animate-in slide-in-from-right-8 duration-700">
                  <h4 className="font-bold text-xl mb-10 flex items-center gap-3">
                    <ShieldCheck size={24} className="text-blue-400" /> Executive Settlement
                  </h4>

                  <div className="space-y-6 flex-1">
                    <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-4 shadow-inner">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText size={16} className="text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">x402 Performance Voucher</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-sm font-medium text-slate-300">Success-Based Reward</span>
                        <span className="text-3xl font-mono font-bold tracking-tighter">12.50 <span className="text-xs text-blue-400 font-bold">xCREDITS</span></span>
                      </div>
                    </div>

                    <div className="p-6 bg-blue-500/5 border border-blue-500/20 rounded-3xl space-y-4 shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Wallet size={16} className="text-blue-400" />
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Institutional Liquidity</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Vault Balance (USDC)</span>
                        <span className="font-mono font-bold">$5.42M</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Execution Required</span>
                        <span className="font-mono font-bold text-blue-400">
                           {selectedStrategy?.id === 's1' ? '$450,000' : selectedStrategy?.id === 's2' ? '$800,000' : '$15,000'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto grid grid-cols-2 gap-4">
                    <button 
                      onClick={handleManualReject}
                      className="py-4 bg-white/5 hover:bg-rose-500/10 border border-white/10 rounded-2xl font-bold transition-all text-slate-400 hover:text-rose-400 flex items-center justify-center gap-2"
                    >
                      <XCircle size={18} /> Reject
                    </button>
                    <button 
                      onClick={handleApproveAndSign}
                      className="py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      Approve & Sign <ArrowRight size={20} />
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE: Signing (Wallet Integration Focus) */}
              {stage === 'SIGNING' && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-in fade-in duration-500">
                  <div className="relative">
                    <div className={`w-28 h-28 border-4 border-dashed rounded-full flex items-center justify-center transition-all duration-700 ${isWalletActionComplete ? 'border-emerald-500 bg-emerald-500/10 rotate-0' : 'border-blue-500/30 animate-spin-slow'}`}>
                      {isWalletActionComplete ? (
                        <CheckCircle2 size={48} className="text-emerald-500 animate-in zoom-in duration-300" />
                      ) : (
                        <Fingerprint size={48} className="text-blue-400 animate-pulse" />
                      )}
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold tracking-tight">
                      {isWalletActionComplete ? "Signature Received" : "Authorizing Transaction"}
                    </h3>
                    <p className="text-slate-400 text-sm max-w-xs leading-relaxed">
                      {isWalletActionComplete 
                        ? "Authentication successful. Passing credentials to x402 enforcement node."
                        : "Please review and confirm the signature request in your wallet extension (MetaMask/Rabby)."}
                    </p>
                  </div>
                  
                  {!isWalletActionComplete && (
                    <div className="flex items-center gap-2 text-[10px] font-bold text-blue-500 uppercase tracking-widest bg-blue-500/10 px-4 py-2 rounded-full border border-blue-500/20">
                      <Loader2 size={12} className="animate-spin" /> Waiting for Hardware Secure Key...
                    </div>
                  )}
                </div>
              )}

              {/* STAGE: Validation (Dry-Run Simulation) */}
              {stage === 'SIMULATING' && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div className="relative scale-110">
                    <div className="w-24 h-24 border-2 border-blue-500/20 rounded-full flex items-center justify-center shadow-2xl">
                      <Loader2 className="animate-spin text-blue-500" size={56} strokeWidth={1} />
                    </div>
                    <div className="absolute -top-1 -right-1">
                      <div className="w-8 h-8 bg-slate-900 border border-blue-500/40 rounded-full flex items-center justify-center shadow-lg">
                        <ShieldCheck size={16} className="text-blue-400" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-2xl font-bold font-mono uppercase tracking-tighter">Phase 3: Validation</h3>
                    <p className="text-slate-500 text-xs tracking-tight uppercase font-bold opacity-60">Executing real-time dry-run fork simulation</p>
                  </div>

                  <div className="w-full max-w-sm space-y-3 bg-black/40 p-6 rounded-[2rem] border border-white/5 shadow-2xl backdrop-blur-sm">
                    {simulationSteps.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-4 text-left">
                        {currentSimStep > idx ? (
                          <div className={`p-1 rounded-full ${outcome === 'SIM_FAIL' && idx === 3 ? 'bg-rose-500/20' : 'bg-emerald-500/20'}`}>
                            <CheckCircle2 size={12} className={outcome === 'SIM_FAIL' && idx === 3 ? 'text-rose-500' : 'text-emerald-500'} />
                          </div>
                        ) : currentSimStep === idx ? (
                          <div className="p-1 bg-blue-500/20 rounded-full">
                            <Loader2 size={12} className="text-blue-400 animate-spin" />
                          </div>
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/10 ml-1" />
                        )}
                        <span className={`text-[11px] font-mono transition-colors duration-500 ${currentSimStep >= idx ? 'text-slate-200' : 'text-slate-600'}`}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STAGE: Final Result */}
              {stage === 'RESULT_MODAL' && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-10 animate-in zoom-in duration-500">
                  {outcome === 'SUCCESS' ? (
                    <>
                      <div className="w-28 h-28 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 shadow-[0_0_50px_-12px_rgba(16,185,129,0.3)]">
                        <CheckCircle2 size={64} className="text-emerald-500" />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-bold tracking-tight">Settlement Executed</h3>
                        <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">Strategy balance updated successfully. Transaction broadcasted across Cronos validators.</p>
                      </div>
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-6 w-full text-left font-mono text-[10px] space-y-2 shadow-inner">
                        <p className="text-slate-500 flex justify-between"><span className="uppercase">Network Hash</span> <span className="text-emerald-500">0xae83...f12c</span></p>
                        <p className="text-slate-500 flex justify-between"><span className="uppercase">Voucher ID</span> <span className="text-slate-300">#INV-9921-X</span></p>
                        <p className="text-slate-500 flex justify-between"><span className="uppercase">Block Height</span> <span className="text-slate-300">#45,201,882</span></p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-28 h-28 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 shadow-[0_0_50px_-12px_rgba(244,63,94,0.3)]">
                        <AlertTriangle size={64} className="text-rose-500" />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-bold tracking-tight text-rose-400">Simulation Failed</h3>
                        <p className="text-slate-400 text-sm max-w-xs mx-auto leading-relaxed">Safety circuit triggered. Execution halted due to excessive price slippage in the target pool.</p>
                      </div>
                      <div className="bg-rose-500/5 border border-rose-500/20 rounded-3xl p-6 w-full text-left space-y-3 shadow-inner">
                        <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest border-b border-rose-500/10 pb-2">Revert Reason</p>
                        <p className="text-xs text-slate-300 leading-relaxed italic opacity-80">
                           "The WBTC/USDC pool on VVS experienced a 0.75% price shift since proposal generation. Strategy tolerance (0.50%) exceeded. Order voided to protect capital."
                        </p>
                      </div>
                    </>
                  )}
                  
                  <button 
                    onClick={handleCloseFlow}
                    className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl font-bold transition-all mt-4 tracking-tight shadow-lg shadow-black/50"
                  >
                    Close Session & Return
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Tailwind helper for slow spin */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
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

export default ApprovalView;
