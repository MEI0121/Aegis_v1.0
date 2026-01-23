
import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Zap, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  ShieldCheck,
  Users,
  Wallet,
  UserPlus,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Fingerprint,
  ShieldAlert,
  ArrowRight,
  X
} from 'lucide-react';

type TreasurySubTab = 'revenue' | 'investors';

interface RevenueItem {
  id: string;
  strategyName: string;
  strategyColor: string;
  feeType: 'Management' | 'Performance';
  amount: string;
  amountUSD: string;
  status: 'Ready' | 'Accruing' | 'Claimed';
}

interface GasAuditItem {
  id: string;
  time: string;
  operation: string;
  gasCost: string;
  reimbursement: string;
  status: 'Reimbursed' | 'Pending';
}

interface InvestorAllocation {
  strategyName: string;
  percentage: number;
  color: string;
}

interface Investor {
  id: string;
  address: string;
  totalInvested: string;
  allocations: InvestorAllocation[];
  pnl: string;
  pnlPercentage: string;
  kycStatus: 'Verified' | 'Pending' | 'Flagged';
  joinDate: string;
}

const MOCK_REVENUE_INITIAL: RevenueItem[] = [
  { id: 'rev1', strategyName: 'Cronos Yield Aggregator', strategyColor: 'bg-emerald-500', feeType: 'Performance', amount: '12,450 CRO', amountUSD: '$1,680.75', status: 'Ready' },
  { id: 'rev2', strategyName: 'ETH Leverage Max', strategyColor: 'bg-rose-500', feeType: 'Management', amount: '2.50 ETH', amountUSD: '$8,550.00', status: 'Accruing' },
  { id: 'rev3', strategyName: 'Meme Momentum Bot', strategyColor: 'bg-violet-500', feeType: 'Performance', amount: '0.12 ETH', amountUSD: '$410.40', status: 'Ready' },
  { id: 'rev4', strategyName: 'Cronos Yield Aggregator', strategyColor: 'bg-emerald-500', feeType: 'Management', amount: '5,000 CRO', amountUSD: '$675.00', status: 'Claimed' },
];

const MOCK_GAS_AUDIT: GasAuditItem[] = [
  { id: 'g1', time: '12 min ago', operation: 's1: Rebalance WBTC/USDC', gasCost: '0.45 CRO', reimbursement: '0.45 CRO', status: 'Reimbursed' },
  { id: 'g2', time: '1 hour ago', operation: 's2: Leverage Adjustment', gasCost: '0.002 ETH', reimbursement: '0.002 ETH', status: 'Reimbursed' },
  { id: 'g3', time: '3 hours ago', operation: 'KYC: 0xInvestor...7a12 Scan', gasCost: '0.12 CRO', reimbursement: '0.12 CRO', status: 'Reimbursed' },
  { id: 'g4', time: 'Just now', operation: 'Admin: Whitelist Update', gasCost: '0.15 CRO', reimbursement: 'Pending', status: 'Pending' },
];

const MOCK_INVESTORS: Investor[] = [
  {
    id: 'i1',
    address: '0xInvestor...7a12',
    totalInvested: '$1,250,000',
    allocations: [
      { strategyName: 'Cronos Yield', percentage: 60, color: 'bg-emerald-500' },
      { strategyName: 'ETH Leverage', percentage: 30, color: 'bg-rose-500' },
      { strategyName: 'Meme Bot', percentage: 10, color: 'bg-violet-500' }
    ],
    pnl: '+$142,400',
    pnlPercentage: '+11.4%',
    kycStatus: 'Verified',
    joinDate: '3 months ago'
  },
  {
    id: 'i2',
    address: '0xWhale...f9b2',
    totalInvested: '$4,500,000',
    allocations: [
      { strategyName: 'Cronos Yield', percentage: 85, color: 'bg-emerald-500' },
      { strategyName: 'ETH Leverage', percentage: 15, color: 'bg-rose-500' }
    ],
    pnl: '+$215,000',
    pnlPercentage: '+4.8%',
    kycStatus: 'Verified',
    joinDate: '6 months ago'
  },
  {
    id: 'i3',
    address: '0xAlpha...e3c1',
    totalInvested: '$85,000',
    allocations: [
      { strategyName: 'Meme Bot', percentage: 100, color: 'bg-violet-500' }
    ],
    pnl: '-$12,400',
    pnlPercentage: '-14.5%',
    kycStatus: 'Pending',
    joinDate: '12 days ago'
  },
  {
    id: 'i4',
    address: '0xRetail...d821',
    totalInvested: '$25,000',
    allocations: [
      { strategyName: 'Cronos Yield', percentage: 40, color: 'bg-emerald-500' },
      { strategyName: 'ETH Leverage', percentage: 40, color: 'bg-rose-500' },
      { strategyName: 'Meme Bot', percentage: 20, color: 'bg-violet-500' }
    ],
    pnl: '+$2,100',
    pnlPercentage: '+8.4%',
    kycStatus: 'Verified',
    joinDate: '1 month ago'
  }
];

const TreasuryView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<TreasurySubTab>('revenue');
  const [revenueItems, setRevenueItems] = useState<RevenueItem[]>(MOCK_REVENUE_INITIAL);
  const [investorFilter, setInvestorFilter] = useState('');
  
  // Claim Process State
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [selectedClaimItem, setSelectedClaimItem] = useState<RevenueItem | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  const handleClaimInitiate = (item: RevenueItem) => {
    setSelectedClaimItem(item);
    setClaimModalOpen(true);
  };

  const handleConfirmClaim = () => {
    setIsSigning(true);
    // Simulate multi-sig signature and network delay
    setTimeout(() => {
      if (selectedClaimItem) {
        setRevenueItems(prev => prev.map(item => 
          item.id === selectedClaimItem.id ? { ...item, status: 'Claimed' } : item
        ));
      }
      setIsSigning(false);
      setClaimModalOpen(false);
      setSelectedClaimItem(null);
      
      // Trigger Global Gas Reimbursement Effect
      window.dispatchEvent(new CustomEvent('aegis-gas-reimburse'));
    }, 2500);
  };

  const handleWhitelist = () => {
    alert("Requesting manager signature to whitelist new investor address...");
  };

  const renderRevenueTab = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Current AUM', value: '$7.42M', change: 'Managed', icon: <Wallet className="text-blue-400" size={20} /> },
          { label: 'Current NAV', value: '$1.12', change: 'Per Share', icon: <TrendingUp className="text-emerald-400" size={20} /> },
          { label: 'Accrued Mgmt Fee', value: '$2,500', change: 'Total Accrued', icon: <DollarSign className="text-blue-400" size={20} /> },
          { label: 'Accrued Perf Fee', value: '$7,731', change: 'Profit Share', icon: <Zap className="text-amber-400" size={20} /> }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-white/5 p-6 rounded-[2rem] shadow-xl group hover:border-blue-500/20 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-500/10 p-3 rounded-2xl group-hover:scale-110 transition-transform">{stat.icon}</div>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-lg bg-slate-800 text-slate-500">
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-mono font-bold text-slate-100">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <h3 className="text-2xl font-bold tracking-tighter uppercase">Revenue Breakdown</h3>
          <button className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2 uppercase tracking-widest">
            Detailed History <ChevronRight size={14} />
          </button>
        </div>
        <div className="bg-slate-900 border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-left border-b border-white/5 bg-black/20">
                  <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px]">Strategy Source</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px]">Fee Type</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Amount</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-center">Status</th>
                  <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {revenueItems.map((rev) => (
                  <tr key={rev.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${rev.strategyColor} shadow-[0_0_10px_rgba(255,255,255,0.1)]`} />
                        <span className="font-bold text-slate-100 text-lg tracking-tight">{rev.strategyName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-8">
                      <div className="flex items-center gap-2">
                        <FileText size={14} className="text-slate-500" />
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{rev.feeType}</span>
                      </div>
                    </td>
                    <td className="px-6 py-8 text-right">
                      <p className="font-mono font-bold text-slate-100 text-lg">{rev.amount}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{rev.amountUSD}</p>
                    </td>
                    <td className="px-6 py-8 text-center">
                      <span className={`text-[9px] font-bold uppercase px-3 py-1.5 rounded-xl border ${
                        rev.status === 'Ready' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                        rev.status === 'Accruing' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                        'bg-slate-800 text-slate-500 border-white/5'
                      }`}>
                        {rev.status}
                      </span>
                    </td>
                    <td className="px-10 py-8 text-right">
                      {rev.status === 'Ready' ? (
                        <button 
                          onClick={() => handleClaimInitiate(rev)}
                          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                        >
                          Claim
                        </button>
                      ) : (
                        <button disabled className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-600 cursor-not-allowed">
                          {rev.status === 'Claimed' ? 'Settled' : 'Accruing'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Gas Audit Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
          <h3 className="text-2xl font-bold tracking-tighter uppercase flex items-center gap-3">
             <Zap size={24} className="text-blue-500" /> Gas Credit Audit
          </h3>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <CheckCircle2 size={14} className="text-emerald-500" /> 100% Sponsorship Coverage
          </div>
        </div>
        <div className="bg-slate-900 border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-left border-b border-white/5 bg-black/20">
                  <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px]">Timestamp</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px]">Operation</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Gas Cost</th>
                  <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">x402 Reimburse</th>
                  <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {MOCK_GAS_AUDIT.map((audit) => (
                  <tr key={audit.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-10 py-8 text-xs text-slate-400 font-medium font-mono">
                      <Clock size={12} className="inline mr-2 opacity-50" /> {audit.time}
                    </td>
                    <td className="px-6 py-8">
                      <span className="text-sm font-bold text-slate-200">{audit.operation}</span>
                    </td>
                    <td className="px-6 py-8 text-right font-mono text-slate-500 font-bold">
                      {audit.gasCost}
                    </td>
                    <td className="px-6 py-8 text-right font-mono text-emerald-500 font-bold">
                      +{audit.reimbursement}
                    </td>
                    <td className="px-10 py-8 text-right">
                      <div className="flex items-center justify-end gap-2 text-[10px] font-bold uppercase tracking-widest">
                        {audit.status === 'Reimbursed' ? (
                          <>
                            <CheckCircle2 size={14} className="text-emerald-500" />
                            <span className="text-emerald-500">Settled</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle size={14} className="text-amber-500 animate-pulse" />
                            <span className="text-amber-500">Processing</span>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Signature Modal */}
      {claimModalOpen && selectedClaimItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-950 border border-white/10 w-full max-w-xl rounded-[3rem] overflow-hidden shadow-2xl relative flex flex-col ring-1 ring-white/10 animate-in zoom-in-95 duration-500">
            <div className="p-8 pb-0 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center border border-blue-500/20">
                   <Fingerprint className="text-blue-400" size={24} />
                 </div>
                 <h4 className="text-xl font-bold tracking-tight uppercase">Manager Signature Required</h4>
              </div>
              <button onClick={() => !isSigning && setClaimModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-all">
                <X size={20} />
              </button>
            </div>

            <div className="p-10 space-y-8">
               <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-6">
                  <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Source Portfolio</p>
                    <div className="flex items-center gap-3 text-slate-100 font-bold text-lg">
                      <div className={`w-3 h-3 rounded-full ${selectedClaimItem.strategyColor}`} />
                      {selectedClaimItem.strategyName}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Fee Amount</p>
                      <p className="text-2xl font-mono font-bold text-blue-400">{selectedClaimItem.amount}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">USD Estimate</p>
                      <p className="text-2xl font-mono font-bold text-slate-100">{selectedClaimItem.amountUSD}</p>
                    </div>
                  </div>
               </div>

               <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-3xl flex items-start gap-4">
                  <ShieldAlert className="text-amber-500 shrink-0" size={24} />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-amber-500">Network Gas Consumption</p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Executing this withdrawal will consume approximately <span className="text-slate-100 font-mono">0.05 ETH</span> from your manager wallet (0xMg...888). Aegis x402 will automatically credit X-CREDITS post-confirmation.
                    </p>
                  </div>
               </div>

               {isSigning ? (
                 <div className="flex flex-col items-center justify-center py-6 space-y-6 animate-in fade-in">
                    <div className="relative">
                      <div className="w-20 h-20 border-2 border-blue-500/20 rounded-full flex items-center justify-center">
                        <Loader2 className="animate-spin text-blue-400" size={40} />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-100 uppercase tracking-widest">Waiting for Multi-Sig Auth</p>
                      <p className="text-[10px] text-slate-500 mt-1 uppercase">Validating on-chain proof...</p>
                    </div>
                 </div>
               ) : (
                 <div className="flex gap-4">
                    <button 
                      onClick={() => setClaimModalOpen(false)}
                      className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleConfirmClaim}
                      className="flex-[2] py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/30 active:scale-95"
                    >
                      Confirm & Sign <ArrowRight size={18} />
                    </button>
                 </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderInvestorsTab = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: 'Total AUM (Managed)', value: '$7.42M', change: '+$1.2M', icon: <Wallet className="text-blue-400" size={24} /> },
          { label: 'Active Investors', value: '1,248', change: '+12', icon: <Users className="text-blue-400" size={24} /> },
          { label: 'Net Inflow (24h)', value: '+$420K', change: 'Stable', icon: <TrendingUp className="text-emerald-400" size={24} /> },
          { label: 'Avg. Portfolio Yield', value: '18.4%', change: '+0.5%', icon: <ShieldCheck className="text-blue-400" size={24} /> }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-white/5 p-8 rounded-[2rem] shadow-xl group hover:border-blue-500/20 transition-all">
            <div className="flex justify-between items-start mb-6">
              <div className="bg-blue-500/10 p-4 rounded-2xl group-hover:scale-110 transition-transform">{stat.icon}</div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${stat.change.includes('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'}`}>
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-mono font-bold text-slate-100">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900/50 p-4 rounded-[2rem] border border-white/5 backdrop-blur-sm gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search address or status..."
              value={investorFilter}
              onChange={(e) => setInvestorFilter(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>
          <button className="p-2.5 bg-slate-950 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all">
            <Filter size={18} />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleWhitelist} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-all">
            <UserPlus size={14} /> Add to Whitelist
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-950 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all">
            <Download size={14} /> Export List
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-500 text-left border-b border-white/5 bg-black/20">
                <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px]">Investor Profile</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Total Invested</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px]">Portfolio Allocation</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-right">PnL (Unrealized)</th>
                <th className="px-6 py-6 font-bold uppercase tracking-widest text-[10px] text-center">KYC Status</th>
                <th className="px-10 py-6 font-bold uppercase tracking-widest text-[10px] text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {MOCK_INVESTORS.filter(i => i.address.toLowerCase().includes(investorFilter.toLowerCase()) || i.kycStatus.toLowerCase().includes(investorFilter.toLowerCase())).map((investor) => (
                <tr key={investor.id} className="hover:bg-white/5 transition-all group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/5 flex items-center justify-center font-bold text-blue-400 shadow-inner group-hover:scale-110 transition-transform">
                        {investor.address.charAt(2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-mono font-bold text-slate-100 text-base">{investor.address}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Joined {investor.joinDate}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-8 text-right font-mono font-bold text-slate-100 text-lg">
                    {investor.totalInvested}
                  </td>
                  <td className="px-6 py-8">
                    <div className="space-y-2">
                      <div className="flex h-3 w-48 rounded-full overflow-hidden bg-slate-800 shadow-inner">
                        {investor.allocations.map((alloc, idx) => (
                          <div 
                            key={idx} 
                            className={`${alloc.color} transition-all duration-1000 h-full relative group/bar`}
                            style={{ width: `${alloc.percentage}%` }}
                          />
                        ))}
                      </div>
                      <div className="flex gap-3 text-[8px] font-bold uppercase tracking-tighter text-slate-500">
                        {investor.allocations.map((alloc, idx) => (
                          <div key={idx} className="flex items-center gap-1">
                            <div className={`w-1.5 h-1.5 rounded-full ${alloc.color}`} />
                            {alloc.percentage}%
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-8 text-right">
                    <div className="flex flex-col items-end">
                      <span className={`font-mono font-bold text-lg ${investor.pnl.includes('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {investor.pnl}
                      </span>
                      <span className={`text-[10px] font-bold ${investor.pnl.includes('+') ? 'text-emerald-500/60' : 'text-rose-500/60'}`}>
                        {investor.pnlPercentage}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-8 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-widest shadow-inner">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        investor.kycStatus === 'Verified' ? 'bg-emerald-500' : 
                        investor.kycStatus === 'Flagged' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
                      }`} />
                      <span className={
                        investor.kycStatus === 'Verified' ? 'text-emerald-500' : 
                        investor.kycStatus === 'Flagged' ? 'text-rose-500' : 'text-amber-500'
                      }>
                        {investor.kycStatus}
                      </span>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-blue-400 transition-all">
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-6xl font-bold tracking-tighter text-slate-100 uppercase">Treasury</h2>
          <p className="text-slate-400 mt-5 text-xl font-medium max-w-xl leading-relaxed">
            Manager revenue hub. Monitor accrued management fees, performance yield, and institutional investor relations.
          </p>
        </div>
        <div className="flex gap-4">
           <div className="bg-slate-900 px-8 py-4 rounded-[2rem] border border-white/10 flex items-center gap-4 shadow-xl">
             <ShieldCheck className="text-blue-500" size={24} />
             <span className="text-sm font-bold uppercase tracking-widest text-slate-400">Institutional Secured</span>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-slate-900/50 p-2 rounded-[2rem] border border-white/5 backdrop-blur-sm shadow-inner sticky top-2 z-20">
        <button
          onClick={() => setActiveSubTab('revenue')}
          className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] text-sm font-bold transition-all relative ${
            activeSubTab === 'revenue' 
              ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
        >
          <Zap size={18} /> Revenue Breakdown
        </button>
        <button
          onClick={() => setActiveSubTab('investors')}
          className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-[1.5rem] text-sm font-bold transition-all relative ${
            activeSubTab === 'investors' 
              ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
        >
          <Users size={18} /> Investor Relations
        </button>
      </div>

      <div className="mt-8">
        {activeSubTab === 'revenue' ? renderRevenueTab() : renderInvestorsTab()}
      </div>

      <div className="mt-8 flex items-center justify-center">
        <div className="bg-blue-500/5 border border-blue-500/10 px-8 py-4 rounded-full flex items-center gap-4 shadow-2xl backdrop-blur-sm">
          <ShieldCheck className="text-blue-500" size={18} />
          <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest">
            Manager Financial Hub — Secured by EIP-712 and Aegis x402 Protocol
          </p>
        </div>
      </div>
      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

// Internal icon for consistency
const Loader2 = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);

export default TreasuryView;
