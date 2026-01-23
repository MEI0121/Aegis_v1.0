
import React, { useState } from 'react';
import { 
  Users, 
  TrendingUp, 
  Wallet, 
  UserPlus, 
  ShieldCheck, 
  MoreHorizontal, 
  Search,
  Filter,
  Download,
  AlertCircle,
  Clock
} from 'lucide-react';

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

const InvestorsView: React.FC = () => {
  const [filter, setFilter] = useState('');

  const handleWhitelist = () => {
    alert("Requesting manager signature to whitelist new investor address...");
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 relative pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-6xl font-bold tracking-tighter text-slate-100">Investors</h2>
          <p className="text-slate-400 mt-5 text-xl font-medium max-w-xl leading-relaxed">
            Manage your institutional and retail client base. Monitor inflows, PnL performance, and KYC compliance.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleWhitelist}
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-[2rem] font-bold flex items-center gap-3 transition-all shadow-xl shadow-blue-600/30 active:scale-95"
          >
            <UserPlus size={20} /> Add to Whitelist
          </button>
        </div>
      </div>

      {/* Top Metrics Grid */}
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

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900/50 p-4 rounded-[2rem] border border-white/5 backdrop-blur-sm gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search address or status..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
            />
          </div>
          <button className="p-2.5 bg-slate-950 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-all">
            <Filter size={18} />
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-[10px] font-bold text-slate-500 flex items-center gap-2 uppercase tracking-widest">
            <Clock size={14} /> Last Sync: 2m ago
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-950 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all">
            <Download size={14} /> Export List
          </button>
        </div>
      </div>

      {/* Main Investor Table */}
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
              {MOCK_INVESTORS.filter(i => i.address.toLowerCase().includes(filter.toLowerCase()) || i.kycStatus.toLowerCase().includes(filter.toLowerCase())).map((investor) => (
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
                          >
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 text-[9px] px-2 py-1 rounded border border-white/10 opacity-0 group-hover/bar:opacity-100 whitespace-nowrap z-10 transition-opacity">
                              {alloc.strategyName}: {alloc.percentage}%
                            </div>
                          </div>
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

      {/* Footer Info */}
      <div className="mt-8 flex items-center justify-center">
        <div className="bg-blue-500/5 border border-blue-500/10 px-8 py-4 rounded-full flex items-center gap-4 shadow-2xl backdrop-blur-sm">
          <ShieldCheck className="text-blue-500" size={18} />
          <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest">
            Identity Management Engine — Verified by Aegis x402 Compliance Nodes
          </p>
        </div>
      </div>
    </div>
  );
};

export default InvestorsView;
