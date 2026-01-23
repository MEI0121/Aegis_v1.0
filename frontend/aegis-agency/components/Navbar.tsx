
import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  ChevronDown, 
  Zap, 
  Copy, 
  ExternalLink, 
  Settings, 
  LogOut,
  Check,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Clock,
  Wallet,
  Loader2
} from 'lucide-react';

interface NavbarProps {
  onBack?: () => void;
  strategyName?: string;
  onNavigateToApprovals?: () => void;
  userAddress: string | null;
  isConnecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ 
  onBack, 
  strategyName, 
  onNavigateToApprovals, 
  userAddress, 
  isConnecting,
  onConnect,
  onDisconnect
}) => {
  const [isIdentityOpen, setIsIdentityOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const notifications = [
    { id: 1, type: 'parameter', text: 'New Parameter Update Pending', strategy: 'Cronos Yield', time: '2m ago' },
    { id: 2, type: 'audit', text: 'Audit Strategy Approved', strategy: 'Node #12', time: '1h ago' },
    { id: 3, type: 'limit', text: 'Withdrawal Request Over Limit', strategy: 'Meme Bot', time: '3h ago' }
  ];

  const handleCopy = () => {
    if (userAddress) {
      navigator.clipboard.writeText(userAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNotificationClick = () => {
    setIsNotificationsOpen(false);
    if (onNavigateToApprovals) onNavigateToApprovals();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsIdentityOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const shortAddress = userAddress 
    ? `${userAddress.slice(0, 6)}...${userAddress.slice(-4)}` 
    : '';

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-slate-950/50 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center gap-4 min-w-[300px]">
        {onBack ? (
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-blue-400 transition-colors group px-3 py-2 rounded-xl hover:bg-white/5"
          >
            <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-bold uppercase tracking-widest">Back to Dashboard</span>
            {strategyName && (
              <>
                <span className="text-slate-700">/</span>
                <span className="text-slate-100 font-bold">{strategyName}</span>
              </>
            )}
          </button>
        ) : (
          <div className="relative group hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search portfolios, assets..." 
              className="bg-slate-900/50 border border-white/5 rounded-full py-2 pl-9 pr-4 w-64 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all text-xs"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        {/* Bell Notifications */}
        <div className="relative" ref={bellRef}>
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className={`relative text-slate-400 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/5 ${isNotificationsOpen ? 'text-blue-400 bg-white/5' : ''}`}
          >
            <Bell size={20} />
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-slate-950" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute top-full right-0 mt-3 w-80 bg-slate-900 border border-white/10 rounded-[2rem] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-100 uppercase tracking-widest">Global Alerts</span>
                <span className="text-[10px] text-blue-400 font-bold px-2 py-0.5 bg-blue-500/10 rounded-lg">3 Active</span>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((n) => (
                  <button 
                    key={n.id}
                    onClick={handleNotificationClick}
                    className="w-full p-4 border-b border-white/5 hover:bg-white/5 text-left transition-colors flex gap-3"
                  >
                    <div className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      n.type === 'parameter' ? 'bg-amber-500/10 text-amber-500' : 
                      n.type === 'audit' ? 'bg-blue-500/10 text-blue-500' : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {n.type === 'parameter' ? <Clock size={16} /> : 
                       n.type === 'audit' ? <ShieldCheck size={16} /> : <Zap size={16} />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-100 mb-0.5">{n.text}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] text-slate-500 font-mono">{n.strategy}</p>
                        <p className="text-[10px] text-slate-600">{n.time}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <button 
                onClick={handleNotificationClick}
                className="w-full p-4 bg-white/5 text-center text-[10px] font-bold text-blue-400 uppercase tracking-widest hover:text-blue-300 flex items-center justify-center gap-2 group"
              >
                Go to Pending Queue <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-white/5" />

        {userAddress ? (
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsIdentityOpen(!isIdentityOpen)}
              className={`flex items-center bg-slate-900 border transition-all rounded-2xl overflow-hidden shadow-xl ring-1 ring-white/5 hover:bg-slate-800 ${isIdentityOpen ? 'border-blue-500/50 ring-blue-500/20' : 'border-white/10'}`}
            >
              <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-600/10 border-r border-white/10 group cursor-default">
                <Zap size={14} className="text-blue-400" />
                <span className="text-xs font-mono font-bold text-blue-400">1.2 ETH</span>
              </div>
              <div className="flex items-center gap-3 px-4 py-2.5 group">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[10px] font-bold text-slate-900 shadow-lg group-hover:scale-110 transition-transform">
                  AE
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter leading-none mb-0.5">Connected Account</p>
                  <p className="text-xs font-mono font-bold text-slate-200">{shortAddress}</p>
                </div>
                <ChevronDown size={14} className={`text-slate-500 transition-transform duration-300 ${isIdentityOpen ? 'rotate-180 text-blue-400' : ''}`} />
              </div>
            </button>

            {isIdentityOpen && (
              <div className="absolute top-full right-0 mt-3 w-80 bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 backdrop-blur-xl">
                <div className="p-8 space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <span>Identity Proof</span>
                      <button onClick={handleCopy} className="hover:text-blue-400 flex items-center gap-1">
                        {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                      </button>
                    </div>
                    <div className="p-4 bg-black/20 border border-white/5 rounded-2xl">
                      <p className="text-xs font-mono font-bold text-slate-100 truncate">{userAddress}</p>
                      <p className="text-[9px] font-bold text-emerald-500 uppercase mt-1">Verified Institutional Tier</p>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-600/5 border border-blue-500/10 rounded-3xl text-center">
                    <p className="text-4xl font-mono font-bold text-slate-100 tracking-tighter">1.245 <span className="text-sm text-blue-400">ETH</span></p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-2">Gas Reserve</p>
                  </div>

                  <div className="space-y-1">
                    <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-slate-400 hover:text-slate-100 transition-all text-sm font-bold">
                      <Settings size={18} /> Account Settings
                    </button>
                    <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-slate-400 hover:text-slate-100 transition-all text-sm font-bold">
                      <ExternalLink size={18} /> Explorer Record
                    </button>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    onDisconnect();
                    setIsIdentityOpen(false);
                  }}
                  className="w-full p-6 bg-white/5 hover:bg-rose-500/10 border-t border-white/5 flex items-center justify-center gap-3 text-rose-500 transition-all font-bold group"
                >
                  <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="text-xs uppercase tracking-widest">Disconnect Wallet</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button 
            onClick={onConnect}
            disabled={isConnecting}
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-2xl font-bold transition-all shadow-xl shadow-blue-600/20 active:scale-95 disabled:opacity-50 min-w-[180px] justify-center"
          >
            {isConnecting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Wallet size={18} />
            )}
            <span className="text-sm uppercase tracking-widest">
              {isConnecting ? 'Authorizing...' : 'Connect Wallet'}
            </span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
