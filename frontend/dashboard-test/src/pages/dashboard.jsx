import { useNavigate } from 'react-router-dom';

const portfolios = [
  { id: "real", name: "🏆 Cronos Hackthon", type: "REAL", risk: "Conservative", apy: "12.5%", desc: "Live connection to Python Agent & Smart Contract." },
  { id: "mock1", name: "🚀 High Alpha Degens", type: "MOCK", risk: "High Risk", apy: "420.69%", desc: "Simulation mode. Mock data only." },
  { id: "mock2", name: "💧 Stablecoin Yield", type: "MOCK", risk: "Low Risk", apy: "4.2%", desc: "Simulation mode. Mock data only." }
];

function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard">
      <h1>Select a Strategy Portfolio</h1>
      <div className="grid">
        {portfolios.map(p => (
          <div key={p.id} className={`card ${p.type === 'REAL' ? 'real-card' : 'mock-card'}`} onClick={() => navigate(`/portfolio/${p.id}`)}>
            <div className="card-header">
              <span className="badge">{p.type}</span>
              <h3>{p.name}</h3>
            </div>
            <div className="card-body">
              <p>{p.desc}</p>
              <div className="stats">
                <span>Risk: <strong>{p.risk}</strong></span>
                <span>APY: <strong>{p.apy}</strong></span>
              </div>
            </div>
            <button>Manage Portfolio →</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;