import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Terminal, Play, Square, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { ethers } from "ethers";

const AgentLiveView: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [proposal, setProposal] = useState<any>(null); // Store latest proposal
  const [canExecute, setCanExecute] = useState(false); // Execute Override button state
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);
  // Fix pollingRef type and assignment for browser compatibility
  const pollingRef = useRef<ReturnType<typeof window.setInterval> | null>(null);

  // TODO: Replace with your actual contract address
  const STRATEGY_ADDR = "0x8FFd4Ac417de9A265826F0f4ddFA37C0a3e2656A";
  // Get account from localStorage (set in App.tsx)
  const account = typeof window !== 'undefined' ? localStorage.getItem('aegis_user_address') : null;

  // Fetch proposal on mount
  useEffect(() => {
    fetchPendingProposal();
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Fetch pending proposal and update state
  const fetchPendingProposal = async () => {
    try {
      const res = await fetch('http://127.0.0.1:5000/proposals/pending', {
        method: 'GET',
        headers: {
          'accept': 'application/json, text/plain, */*',
        },
      });
      const data = await res.json();
      if (data.status === 'success' && data.data && data.data.length > 0) {
        setProposal(data.data[0]);
        setCanExecute(true);
        setLogs(prev => [...prev, `[SYSTEM]: Proposal ready. Signature: ${data.data[0].agent_signature}`]);
      } else {
        setProposal(null);
        setCanExecute(false);
      }
    } catch (e) {
      setProposal(null);
      setCanExecute(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const startAnalysis = async () => {
    setIsProcessing(true);
    setLogs(prev => [...prev, `[SYSTEM]: Initiating LangGraph workflow for strategy \"Cronos Yield Aggregator\"...`]);

    // Simulate thinking steps
    const steps = [
      "Connecting to TEE (Trusted Execution Environment)...",
      "Scanning Cronos Chain RPC nodes for gas prices...",
      "Fetching VVS Finance pool liquidity data...",
      "Analyzing Tectonic lending APYs vs stablecoin borrow rates...",
      "Validating trade proposal against x402 risk limits..."
    ];

    for (const step of steps) {
      await new Promise(r => setTimeout(r, 800));
      setLogs(prev => [...prev, `[AI-NODE]: ${step}`]);
    }

    // Trigger backend
    try {
      await fetch('http://127.0.0.1:5000/trigger', {
        method: 'POST',
        headers: {
          'accept': 'application/json, text/plain, */*',
        },
      });
      setLogs(prev => [...prev, `[SYSTEM]: Triggered backend rebalance.`]);
    } catch (e) {
      setLogs(prev => [...prev, `[SYSTEM]: Failed to trigger backend.`]);
      setIsProcessing(false);
      return;
    }

    // Poll for proposal
    if (pollingRef.current) clearInterval(pollingRef.current);
    // Fix pollingRef assignment
    pollingRef.current = window.setInterval(async () => {
      try {
        const res = await fetch('http://127.0.0.1:5000/proposals/pending', {
          method: 'GET',
          headers: {
            'accept': 'application/json, text/plain, */*',
          },
        });
        const data = await res.json();
        if (data.status === 'success' && data.data && data.data.length > 0) {
          setProposal(data.data[0]);
          setCanExecute(true);
          setLogs(prev => [...prev, `[SYSTEM]: Proposal ready. Signature: ${data.data[0].agent_signature}`]);
          if (pollingRef.current) clearInterval(pollingRef.current);
          setIsProcessing(false);
        }
      } catch (e) {
        // ignore
      }
    }, 2000);
  };

  // Replace handleExecuteOverride with handleExecute
  const handleExecute = async (proposal: any) => {
    console.log("📦 [Debug] The original proposal returned by the API:", proposal);
    if (!account) return alert("Connect Wallet First!");
    console.log("🔥 [Debug] Start processing proposal:", proposal.id);
    // 1. Get the original Base64 string
    const rawEnvelope = proposal.signature || proposal.agent_signature || proposal.payload;
    if (!rawEnvelope) {
      alert("❌ Signature data not found in proposal!");
      return;
    }
    let decodedObj;
    let realPayload;
    let realSignature;
    try {
      // 2. Base64 Decode + JSON Parse
      if (typeof rawEnvelope === 'object') {
        decodedObj = rawEnvelope;
      } else {
        const jsonStr = atob(rawEnvelope);
        console.log("🧅 [Debug] Base64解码后的JSON:", jsonStr);
        decodedObj = JSON.parse(jsonStr);
      }
      console.log("📦 [Debug] Parsed complete object:", decodedObj);
      // 3. Core: Separate transaction data (Payload) and signature (Signature)
      realPayload = decodedObj.payload || decodedObj;
      const tempSig = decodedObj.signature || decodedObj.agent_signature || decodedObj.hex || realPayload.signature || realPayload.agent_signature;
      if (!tempSig) {
        alert("❌ Unable to extract signature data!");
        setLoading(false);
        return;
      }
      realSignature = tempSig.startsWith('0x') ? tempSig : `0x${tempSig}`;
      console.log("👗 [Debug] Signature after adding prefix:", realSignature);
    } catch (e) {
      console.error("💥 Analyze crash:", e);
      alert("Signature data parsing failed, please refer to the console");
      return;
    }
    // 4. Prepare EIP-712 parameters
    const domain = {
      name: "PermanentStrategy",
      version: "1.0",
      chainId: 338,
      verifyingContract: STRATEGY_ADDR
    };
    const types = {
      ActionRequest: [
        { name: "target", type: "address" },
        { name: "data", type: "bytes" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" }
      ]
    };
    // 1. Processing Data: Ensure that it starts with 0x
    let cleanData = realPayload.data;
    if (!cleanData.startsWith('0x')) {
      cleanData = `0x${cleanData}`;
    }
    // 2. Handle Address: Ensure it is in Checksum format
    const cleanTarget = ethers.getAddress(realPayload.target.toLowerCase());
    const value = {
      target: cleanTarget,
      data: cleanData,
      nonce: parseInt(realPayload.nonce),
      deadline: parseInt(realPayload.deadline)
    };
    console.log("🔓 [Debug] Value after strong type conversion:", value);
    console.log("🛠️ [Debug] Value used for front-end signature verification:", value);
    setLoading(true);
    setStatusMsg("🕵️‍♂️ Verifying & Signing...");
    try {
      // 6. Manager Signature (MetaMask)
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const managerSignature = await signer.signTypedData(domain, types, value);
      console.log("📝 Agent Signature (Backend):", realPayload.signature);
      console.log("✍️ Manager Signature (MetaMask):", managerSignature);
      setStatusMsg("🔗 Submitting to Blockchain...");
      const abi = ["function executeRebalance(address target, bytes data, uint256 nonce, uint256 deadline, bytes sigAgent, bytes sigManager) external"];
      const contract = new ethers.Contract(STRATEGY_ADDR, abi, signer);
      let agentSig = realPayload.signature;
      if (!agentSig.startsWith("0x")) {
        agentSig = "0x" + agentSig;
      }
      let managerSig = managerSignature;
      if (!managerSig.startsWith("0x")) {
        managerSig = "0x" + managerSig;
      }
      console.log("🚀 Final submission parameters:");
      console.log("   👉 Agent Sig:", agentSig);
      console.log("   👉 Manager Sig:", managerSig);
      // Fix contract call for ethers v6: use await contract["executeRebalance"](...)
      const tx = await contract["executeRebalance"](
        value.target,
        value.data,
        value.nonce,
        value.deadline,
        agentSig,
        managerSig
      );
      setStatusMsg(`🚀 Transaction Sent! Hash: ${tx.hash}`);
      await tx.wait();
      setStatusMsg("✅ Rebalance Executed Successfully!");
      // Notify backend update status
      try {
        console.log("📡 Notify backend update status...");
        const response = await fetch(`http://127.0.0.1:5000/api/proposals/${proposal.id}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'EXECUTED',
            tx_hash: tx.hash
          })
        });
        if (response.ok) {
          console.log("✅ The database status has been updated");
          window.location.reload();
        } else {
          console.warn("⚠️ Chain success, but status update failed");
        }
      } catch (apiErr) {
        console.error("❌ Status synchronization interface error:", apiErr);
      }
    } catch (err: any) {
      console.error("Execution failed:", err);
      if (err.message && err.message.includes("user rejected") || err.code === 4001) {
        setStatusMsg("❌ User Rejected Signature");
      } else if (err.message && err.message.includes("InvalidSignature")) {
        setStatusMsg("❌ Contract Rejected: Invalid Signature (Agent or Manager)");
      } else {
        setStatusMsg(`❌ Error: ${err.message ? err.message.slice(0, 50) : 'Unknown error'}...`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Sparkles className="text-blue-400" /> AI Agent Activity
          </h2>
          <p className="text-slate-400 mt-1">Live monitoring of the LangGraph state machine and decision flow.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setLogs([])}
            className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all"
          >
            Clear Terminal
          </button>
          <button 
            onClick={startAnalysis}
            disabled={isProcessing}
            className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} />}
            Trigger Manual Rebalance
          </button>
          <button
            onClick={() => handleExecute(proposal)}
            disabled={!canExecute || loading}
            className="px-6 py-2 bg-amber-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-amber-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
          >
            <Square size={16} />
            Execute Override
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[600px]">
            <div className="bg-slate-800/50 p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal size={18} className="text-emerald-400" />
                <span className="text-sm font-mono font-bold text-slate-300">aegis-agent-core-v2.bin</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/30" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/30" />
              </div>
            </div>
            
            <div 
              ref={scrollRef}
              className="flex-1 p-6 font-mono text-sm overflow-y-auto space-y-2 bg-black/40"
            >
              {logs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50 space-y-4">
                  <Cpu size={48} />
                  <p>Awaiting agent activity signals...</p>
                </div>
              ) : (
                logs.map((log, i) => {
                  let textColor = "text-slate-400";
                  if (log.includes("[SYSTEM]")) textColor = "text-blue-400";
                  if (log.includes("[AI-NODE]")) textColor = "text-violet-400";
                  if (log.includes("[AI-LOGIC]")) textColor = "text-slate-100";
                  if (log.includes("[SUCCESS]")) textColor = "text-emerald-400";
                  
                  return (
                    <div key={i} className={`${textColor} animate-in slide-in-from-left duration-300`}>
                      <span className="opacity-30 mr-2">[{new Date().toLocaleTimeString()}]</span>
                      {log}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-white/5 p-6 rounded-2xl">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" /> Risk Circuit
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                <p className="text-[10px] uppercase font-bold text-emerald-500 mb-1">Status</p>
                <p className="text-sm font-bold">NORMAL OPERATIONS</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Drift Limit</span>
                  <span>5%</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Trade Freq</span>
                  <span>1/hr</span>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500">Oracle Sync</span>
                  <span className="text-emerald-500">LOCKED</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-white/5 p-6 rounded-2xl">
            <h3 className="font-bold mb-4">Agent DNA</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Sparkles size={18} className="text-blue-400" />
                </div>
                <div>
                  <p className="text-xs font-bold">Gemini 3 Flash</p>
                  <p className="text-[10px] text-slate-500">Core Logic Provider</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Cpu size={18} className="text-violet-400" />
                </div>
                <div>
                  <p className="text-xs font-bold">x402 Protocol</p>
                  <p className="text-[10px] text-slate-500">Auth & Settlement</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Show statusMsg if present */}
      {statusMsg && (
        <div className="mt-4 text-center text-sm text-blue-400 font-mono">{statusMsg}</div>
      )}
    </div>
  );
};

export default AgentLiveView;
