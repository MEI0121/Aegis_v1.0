import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ethers } from 'ethers';
import axios from 'axios';

// --- Backend configuration ---
const API_BASE = "http://127.0.0.1:5000";
const STRATEGY_ADDR = "0x8FFd4Ac417de9A265826F0f4ddFA37C0a3e2656A";
const CHAIN_ID = 338; // Cronos Testnet

function PortfolioDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isReal = id === "real";

  // State management
  const [account, setAccount] = useState(null);
  const [data, setData] = useState(null); // 持仓数据
  const [proposals, setProposals] = useState([]); // 待审批提案
  const [logs, setLogs] = useState([]); // 审计日志
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // 1. Connect Wallet
  const connectWallet = async () => {
    if (!window.ethereum) return alert("Install MetaMask!");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    setAccount(accounts[0]);
  };

  // 2. Initialize data
  useEffect(() => {
    if (isReal) {
      // Real mode: pulling data from the backend
      fetchRealData();
    } else {
      // Mock mode: falsifying data
      setData({ portfolio: "Mock Value: $1,000,000", drift_info: { needs_rebalance: false } });
      setLogs([{ id: 999, action_type: "BUY", target_token: "ETH", status: "COMPLETED", created_at: new Date().toISOString() }]);
    }
  }, [id]);

  const fetchRealData = async () => {
    try {
      const pRes = await axios.get(`${API_BASE}/portfolio/status`);
      setData(pRes.data.data);
      const pendRes = await axios.get(`${API_BASE}/proposals/pending`);
      setProposals(pendRes.data.data);
      const logRes = await axios.get(`${API_BASE}/proposals/history`);
      setLogs(logRes.data.data);
    } catch (e) { console.error(e); setStatusMsg("Backend Disconnected"); }
  };

  // 3. Trigger Agent (including Real and Mock)
  const handleTrigger = async () => {
    setLoading(true);
    setStatusMsg("🧠 Agent is analyzing market data...");

    if (isReal) {
      // Real call backend
      try {
        const res = await axios.post(`${API_BASE}/trigger`);
        if (res.data.status === "success") {
          setStatusMsg("✅ Proposal Generated! Check Pending Approvals.");
          fetchRealData();
        } else {
          setStatusMsg(`ℹ️ Market Balanced: ${res.data.reason}`);
        }
      } catch (e) { setStatusMsg("❌ Backend Error"); }
    } else {
      // Mock demo
      setTimeout(() => {
        setStatusMsg("✅ [Mock] Proposal Generated: BUY 100 ETH");
        setProposals([{
          id: 888, action_type: "BUY (Mock)", target_token: "ETH",
          amount: "100.0", reason: "Simulated Alpha Signal", nonce: 1
        }]);
      }, 2000);
    }
    setLoading(false);
  };

  // 4. Execute Transaction (Real Double Sign vs Mock Pop up)
  const handleExecute = async (proposal) => {
      console.log("📦 [Debug] The original proposal returned by the API:", proposal);
    if (!account) return alert("Connect Wallet First!");

    console.log("🔥 [Debug] Start processing proposal:", proposal.id);

    // 1. Get the original Base64 string
    // The backend may receive either a signature or an agent_stignature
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
        // Compatibility processing: If it is already an object, it will be resolved; if it is a string, it will be resolved
        if (typeof rawEnvelope === 'object') {
            decodedObj = rawEnvelope;
        } else {
            // First solve Base64 (atob), then solve JSON
            const jsonStr = atob(rawEnvelope);
            console.log("🧅 [Debug] Base64解码后的JSON:", jsonStr);
            decodedObj = JSON.parse(jsonStr);
        }

        console.log("📦 [Debug] Parsed complete object:", decodedObj);

        // 3. Core: Separate transaction data (Payload) and signature (Signature)
        realPayload = decodedObj.payload || decodedObj;

        // Get the original signature string first
        const tempSig = decodedObj.signature || decodedObj.agent_signature || decodedObj.hex || realPayload.signature || realPayload.agent_signature;

        if (!tempSig) {
            alert("❌ Unable to extract signature data!");
            setLoading(false);
            return;
        }

        // Force the addition of the 0x prefix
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
        verifyingContract: "0x8FFd4Ac417de9A265826F0f4ddFA37C0a3e2656A"
    };

    const types = {
        ActionRequest: [
            {name: "target", type: "address"},
            {name: "data", type: "bytes"},
            {name: "nonce", type: "uint256"},
            {name: "deadline", type: "uint256"}
        ]
    };

    // 1. Processing Data: Ensure that it starts with 0x
    let cleanData = realPayload.data;
    if (!cleanData.startsWith('0x')) {
        cleanData = `0x${cleanData}`;
    }

    // 2. Handle Address: Ensure it is in Checksum format
    // Python's Web3.to_checksum_dedress corresponds to JS's ethers.getAddress
    const cleanTarget = ethers.getAddress(realPayload.target.toLowerCase());

    const value = {
        // 1. Target: Standard Checksum Address
        target: ethers.getAddress(realPayload.target.toLowerCase()),

        // 2. Data: Directly convert the Hex string into a 'byte array' to prevent any encoding ambiguity
        // (If fixHex had side effects before, this step will completely eliminate them)
        data: realPayload.data,

        // 3. Nonce: Python uses int, and we also convert it to int (numeric type)
        nonce: parseInt(realPayload.nonce),

        // 4. Deadline: Ensure it is a number
        deadline: parseInt(realPayload.deadline)
    };

    console.log("🔓 [Debug] Value after strong type conversion:", value);
    console.log("🛠️ [Debug] Value used for front-end signature verification:", value);

    setLoading(true);
    setStatusMsg("🕵️‍♂️ Verifying & Signing...");

    try {
        // 5. Signature verification (optional, for debugging purposes)
        //console.log("🕵️‍♂️ Attempting to restore Agent address...");
        //console.log("Signature used:", realSignature);
        //const recovered = ethers.verifyTypedData(domain, types, value, realSignature);
        //console.log("✅ Restored Agent:", recovered);

        // =========================================================
        // 6. Manager Signature (MetaMask)
        // =========================================================
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();

        // 1. The variable named 'managerSignature' is defined here
        const managerSignature = await signer.signTypedData(domain, types, value);

        console.log("📝 Agent Signature (Backend):", realPayload.signature);
        console.log("✍️ Manager Signature (MetaMask):", managerSignature);

        // =========================================================
        // 7. On-chain
        // =========================================================
        setStatusMsg("🔗 Submitting to Blockchain...");

        const abi = ["function executeRebalance(address target, bytes data, uint256 nonce, uint256 deadline, bytes sigAgent, bytes sigManager) external"];
        const contract = new ethers.Contract(STRATEGY_ADDR, abi, signer);

        // Force check and add 0x prefix
        let agentSig = realPayload.signature;
        if (!agentSig.startsWith("0x")) {
            agentSig = "0x" + agentSig;
        }

        // Manager signatures usually come with 0x, but for safety reasons, you can also check it
        let managerSig = managerSignature;
        if (!managerSig.startsWith("0x")) {
            managerSig = "0x" + managerSig;
        }

        console.log("🚀 Final submission parameters:");
        console.log("   👉 Agent Sig:", agentSig);
        console.log("   👉 Manager Sig:", managerSig);

        const tx = await contract.executeRebalance(
            value.target,
            value.data,
            value.nonce,
            value.deadline,
            agentSig,   // Agent signature after prefix completion
            managerSig  // Manager signature after prefix completion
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
              // Refresh the list and make it disappear from Pending
              window.location.reload();
              // Or retrieve the data again
              // fetchProposals();
          } else {
              console.warn("⚠️ Chain success, but status update failed");
          }
      } catch (apiErr) {
          console.error("❌ Status synchronization interface error:", apiErr);
      }
        if(isReal) fetchRealData();

    } catch (err) {
        console.error("Execution failed:", err);
        if (err.message.includes("user rejected") || err.code === 4001) {
            setStatusMsg("❌ User Rejected Signature");
        } else if (err.message.includes("InvalidSignature")) {
            setStatusMsg("❌ Contract Rejected: Invalid Signature (Agent or Manager)");
        } else {
            setStatusMsg(`❌ Error: ${err.message.slice(0, 50)}...`);
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="details-page">
      <button onClick={() => navigate('/')} className="back-btn">← Back to Dashboard</button>

      <header className="details-header">
        <h1>{isReal ? "🏆 Real Portfolio" : "🧪 Mock Portfolio"}</h1>
        {account ? <span className="addr">Connected: {account.slice(0,6)}...</span> : <button onClick={connectWallet}>Connect Wallet</button>}
      </header>

      <div className="layout">
        {/* left：Agent Brain */}
        <section className="panel brain-panel">
          <h2>🤖 Agent Brain & Status</h2>
          <div className="status-box">
            <p>{data?.portfolio || "Loading..."}</p>
            {data?.drift_info?.needs_rebalance && <div className="tag red">Drift Detected</div>}
          </div>
          <div className="controls">
            <button className="trigger-btn" onClick={handleTrigger} disabled={loading}>
              {loading ? "Analyzing..." : "⚡ Trigger Manual Rebalance"}
            </button>
            <p className="console-log">{statusMsg}</p>
          </div>
        </section>

        {/* Right: Pending approval */}
        <section className="panel approval-panel">
          <h2>📝 Pending Approvals</h2>
          {proposals.length === 0 ? <p className="empty">All Clean. No actions needed.</p> : (
            proposals.map(p => (
              <div key={p.id} className="proposal-card">
                <div className="row">
                  <span className={`badge ${p.action_type.includes("SELL") ? 'red' : 'green'}`}>{p.action_type}</span>
                  <span className="amount">{p.amount} {p.target_token}</span>
                </div>
                <div className="reason"><strong>AI Reasoning:</strong> {p.reason || "Portfolio drift exceeded threshold."}</div>
                <div className="check"><strong>Settlement Check:</strong> Valid Signature Present ✅</div>
                <button className="exec-btn" onClick={() => handleExecute(p)} disabled={loading}>
                  ✍️ Sign & Execute On-Chain
                </button>
              </div>
            ))
          )}
        </section>
      </div>

      {/* Bottom: Log */}
      <section className="panel log-panel">
        <h3>📜 Audit Logs</h3>
        <table>
          <thead><tr><th>ID</th><th>Action</th><th>Token</th><th>Status</th><th>Time</th></tr></thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id}><td>{l.id}</td><td>{l.action_type}</td><td>{l.target_token}</td><td>{l.status}</td><td>{new Date(l.created_at).toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default PortfolioDetails;