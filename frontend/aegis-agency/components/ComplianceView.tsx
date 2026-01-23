
import React, { useState } from 'react';
import { checkCompliance } from '../services/gemini';
import { ShieldAlert, Search, FileCheck, AlertCircle, Loader2, UserCheck } from 'lucide-react';

const ComplianceView: React.FC = () => {
  const [address, setAddress] = useState('');
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async () => {
    if (!address) return;
    setLoading(true);
    // const result = await checkCompliance(address);
    // setReport(result);
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">KYC / AML Intelligence</h2>
        <p className="text-slate-400 mt-1">AI-driven identity verification and address profiling for institutional safety.</p>
      </div>

      <div className="bg-slate-900 border border-white/5 rounded-2xl p-8 max-w-4xl mx-auto">
        <div className="flex flex-col items-center text-center space-y-6 mb-12">
          <div className="w-20 h-20 rounded-3xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <ShieldAlert className="text-blue-500" size={40} />
          </div>
          <div className="max-w-md">
            <h3 className="text-xl font-bold">Address Reputation Scan</h3>
            <p className="text-sm text-slate-400 mt-2">
              Our AI Agent scans for interactions with OFAC-sanctioned addresses and monitors for high-risk behavioral patterns.
            </p>
          </div>
        </div>

        <div className="flex gap-4 max-w-2xl mx-auto mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter wallet address (0x...)" 
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-sm"
            />
          </div>
          <button 
            onClick={handleScan}
            disabled={loading}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 transition-all flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <FileCheck size={20} />}
            Scan
          </button>
        </div>

        {report ? (
          <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 animate-in slide-in-from-bottom duration-500">
            <div className="flex items-center gap-2 mb-4 text-blue-400 font-bold">
              <Sparkles size={18} />
              <h4>AI Analysis Result</h4>
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-line bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">
              {report}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs font-bold hover:bg-white/10 transition-all">Download PDF Report</button>
              <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2">
                <UserCheck size={14} /> Whitelist Address
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-50 grayscale">
            {[
              { label: 'OFAC Matching', icon: ShieldAlert },
              { label: 'Mixer Detection', icon: AlertCircle },
              { label: 'Risk Scoring', icon: Sparkles },
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center p-4 border border-dashed border-white/10 rounded-2xl text-center">
                <feature.icon className="mb-2" size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">{feature.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Internal icon for consistency
const Sparkles = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
    <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);

export default ComplianceView;
