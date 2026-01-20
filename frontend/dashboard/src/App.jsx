import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import PortfolioDetails from './pages/PortfolioDetails'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <nav className="navbar">
        <h2>🛡️ Aegis Asset Management</h2>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/portfolio/:id" element={<PortfolioDetails />} />
      </Routes>
    </div>
  )
}

export default App