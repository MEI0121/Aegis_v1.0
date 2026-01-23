
import React, { useState, useEffect } from 'react';
import { NAVIGATION_ITEMS } from '../constants';
import { DashboardTab } from '../types';
import { Shield, ChevronRight, Settings, CheckCircle2 } from 'lucide-react';

interface SidebarProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  userAddress: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userAddress }) => {
  const [isReimbursing, setIsReimbursing] = useState(false);

  useEffect(() => {
    const handleReimburseEvent = () => {
      setIsReimbursing(true);
      setTimeout(() => setIsReimbursing(false), 3000);
    };

    window.addEventListener('aegis-gas-reimburse', handleReimburseEvent);
    return () => window.removeEventListener('aegis-gas-reimburse', handleReimburseEvent);
  }, []);

  return (
    <aside className="w-64 border-r border-white/5 bg-slate-950 flex flex-col h-full shrink-0 z-40">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-gradient-to-br from-blue-600 to-violet-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Shield className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none mb-1">AEGIS ALTS</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">AI Native Fund</p>
          </div>
        </div>

        <nav className="space-y-1">
          {NAVIGATION_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as DashboardTab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                activeTab === item.id 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-inner' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className={activeTab === item.id ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}>
                {item.icon}
              </span>
              {item.name}
              {activeTab === item.id && <ChevronRight size={14} className="ml-auto" />}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 space-y-4">
        {/* Persistent Gas Credits Module */}
        <div className={`bg-gradient-to-br from-slate-900 to-slate-800 p-5 rounded-[2rem] border relative overflow-hidden group shadow-xl transition-all duration-500 ${
          isReimbursing ? 'border-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.2)] scale-105 ring-1 ring-emerald-500/20' : 'border-white/5'
        }`}>
          <div className={`absolute -right-4 -top-4 w-16 h-16 rounded-full blur-xl transition-all duration-700 ${
            isReimbursing ? 'bg-emerald-500/40' : 'bg-blue-500/10'
          }`} />
          
          <div className="flex items-center justify-between mb-3">
             <h4 className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">X402 GAS CREDITS</h4>
             <div className={`flex items-center gap-1 text-[8px] font-bold transition-colors duration-500 ${isReimbursing ? 'text-emerald-400' : 'text-emerald-500'}`}>
                {isReimbursing ? (
                   <span className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      REIMBURSING...
                   </span>
                ) : (
                   <><CheckCircle2 size={10} /> AUTO-REIMBURSE</>
                )}
             </div>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-2xl font-mono font-bold text-slate-100">12,450</span>
            <span className="text-[10px] text-blue-400 font-bold mb-1 tracking-widest">X-CREDIT</span>
          </div>

          <div className="w-full bg-slate-700 h-1.5 rounded-full mt-4 overflow-hidden">
            <div className={`h-full shadow-[0_0_10px_rgba(59,130,246,0.6)] transition-all duration-1000 ${
              isReimbursing ? 'bg-emerald-500 w-[72%] animate-pulse' : 'bg-blue-500 w-[70%]'
            }`} />
          </div>

          <p className="text-[8px] text-slate-500 font-mono mt-3 truncate opacity-60">
            {userAddress ? `AUTH: ${userAddress.slice(0, 12)}...` : 'AUTH: NO WALLET'}
          </p>

          <button className="w-full mt-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-2 text-[10px] font-bold transition-all uppercase tracking-widest">
            Recharge Credits
          </button>
        </div>

        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-white transition-colors group">
          <Settings size={18} className="group-hover:rotate-90 transition-transform duration-500" />
          <span className="text-xs font-bold uppercase tracking-widest">Global Settings</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
