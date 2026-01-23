
import React from 'react';
import { MOCK_STRATEGIES } from '../constants';
import { Shield, Zap, TrendingUp, Info } from 'lucide-react';

const Marketplace: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Strategy Marketplace</h2>
        <p className="text-slate-400 mt-1">Deploy capital into high-performance AI agents governed by the x402 protocol.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_STRATEGIES.map((strategy) => (
          <div key={strategy.id} className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden group hover:border-blue-500/30 transition-all flex flex-col">
            <div className="p-6 space-y-4 flex-1">
              <div className="flex justify-between items-start">
                <div className="bg-blue-500/10 p-3 rounded-xl">
                  <Shield className="text-blue-500" size={24} />
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                  strategy.risk === 'Low' ? 'bg-emerald-500/10 text-emerald-500' : 
                  strategy.risk === 'Medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                }`}>
                  {strategy.risk} Risk
                </span>
              </div>
              
              <div>
                <h3 className="text-xl font-bold group-hover:text-blue-400 transition-colors">{strategy.name}</h3>
                <p className="text-sm text-slate-400 mt-2 line-clamp-2">{strategy.description}</p>
              </div>

              <div className="flex gap-2">
                {strategy.tags.map((tag, i) => (
                  <span key={i} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-white/5">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Est. APY</p>
                  <p className="text-lg font-mono font-bold text-emerald-400">+{strategy.apy}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">AUM</p>
                  <p className="text-lg font-mono font-bold">${(strategy.aum / 1000000).toFixed(1)}M</p>
                </div>
              </div>
            </div>

            <div className="p-6 pt-0 flex gap-2">
              <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/10">
                Subscribe Strategy
              </button>
              <button className="p-2.5 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                <Info size={20} className="text-slate-400" />
              </button>
            </div>
          </div>
        ))}

        <div className="border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center p-8 text-center bg-white/5 hover:bg-white/10 transition-all cursor-pointer group">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Zap className="text-slate-400 group-hover:text-blue-400" size={24} />
          </div>
          <h3 className="font-bold text-lg">List Your Agent</h3>
          <p className="text-sm text-slate-500 mt-2">Become a strategy manager and earn performance fees via x402.</p>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
