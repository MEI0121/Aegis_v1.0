
import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ComplianceView from './components/ComplianceView';
import StrategyWorkspace from './components/StrategyWorkspace';
import TreasuryView from './components/TreasuryView';
import { DashboardTab, DashboardSubTab, Strategy } from './types';
import { MOCK_STRATEGIES as INITIAL_STRATEGIES } from './constants';
import { BrowserProvider } from 'ethers';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(DashboardTab.DASHBOARD);
  const [dashboardSubTab, setDashboardSubTab] = useState<DashboardSubTab>(DashboardSubTab.PORTFOLIO_VIEW);
  const [selectedStrategyId, setSelectedStrategyId] = useState<string | null>(null);
  const [strategies, setStrategies] = useState<Strategy[]>(INITIAL_STRATEGIES);
  
  // Wallet State
  const [userAddress, setUserAddress] = useState<string | null>(localStorage.getItem('aegis_user_address'));
  const [isConnecting, setIsConnecting] = useState(false);

  // Persistence
  useEffect(() => {
    if (userAddress) {
      localStorage.setItem('aegis_user_address', userAddress);
    } else {
      localStorage.removeItem('aegis_user_address');
    }
  }, [userAddress]);

  // Check for existing connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      if ((window as any).ethereum) {
        try {
          const provider = new BrowserProvider((window as any).ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setUserAddress(accounts[0].address);
          }
        } catch (error) {
          console.error("Auto-connect check failed:", error);
        }
      }
    };
    checkConnection();
  }, []);

  // Handle Account Changes from Provider
  useEffect(() => {
    if ((window as any).ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setUserAddress(accounts[0]);
        } else {
          setUserAddress(null);
        }
      };
      (window as any).ethereum.on('accountsChanged', handleAccountsChanged);
      return () => {
        (window as any).ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  const connectWallet = useCallback(async () => {
    if (!(window as any).ethereum) {
      alert("Please install MetaMask or another Web3 wallet to use Aegis Alts.");
      return;
    }

    setIsConnecting(true);
    try {
      const provider = new BrowserProvider((window as any).ethereum);
      // eth_requestAccounts triggers the popup
      const accounts = await provider.send("eth_requestAccounts", []);
      if (accounts && accounts.length > 0) {
        setUserAddress(accounts[0]);
      }
    } catch (error: any) {
      console.error("Wallet connection failed:", error);
      if (error.code === 4001) {
        // User rejected the request
        console.log("Connection rejected by user.");
      } else {
        alert("Connection failed. Check your wallet status.");
      }
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setUserAddress(null);
  }, []);

  const selectedStrategy = strategies.find(s => s.id === selectedStrategyId) || null;

  const handleSelectStrategy = (id: string) => {
    setSelectedStrategyId(id);
  };

  const handleBackToDashboard = () => {
    setSelectedStrategyId(null);
    setActiveTab(DashboardTab.DASHBOARD);
  };

  const handleAddPortfolio = (newPortfolio: Strategy) => {
    setStrategies(prev => [newPortfolio, ...prev]);
  };

  const handleJumpToApprovals = () => {
    setSelectedStrategyId(null);
    setActiveTab(DashboardTab.DASHBOARD);
    setDashboardSubTab(DashboardSubTab.PENDING_APPROVALS);
  };

  const renderL1Content = () => {
    switch (activeTab) {
      case DashboardTab.DASHBOARD:
        return <Dashboard 
          strategies={strategies} 
          onSelectStrategy={handleSelectStrategy} 
          setActiveTab={setActiveTab} 
          onAddPortfolio={handleAddPortfolio}
          activeSubTab={dashboardSubTab}
          onSubTabChange={setDashboardSubTab}
        />;
      case DashboardTab.TREASURY:
        return <TreasuryView />;
      case DashboardTab.COMPLIANCE:
        return <ComplianceView />;
      default:
        return <Dashboard 
          strategies={strategies} 
          onSelectStrategy={handleSelectStrategy} 
          setActiveTab={setActiveTab} 
          onAddPortfolio={handleAddPortfolio}
          activeSubTab={dashboardSubTab}
          onSubTabChange={setDashboardSubTab}
        />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      <Sidebar 
        activeTab={activeTab} 
        userAddress={userAddress}
        setActiveTab={(tab) => {
          setSelectedStrategyId(null);
          setActiveTab(tab as DashboardTab);
          if (tab === DashboardTab.DASHBOARD) setDashboardSubTab(DashboardSubTab.PORTFOLIO_VIEW);
        }} 
      />
      
      <div className="flex flex-col flex-1 overflow-hidden">
        <Navbar 
          onBack={selectedStrategyId ? handleBackToDashboard : undefined}
          strategyName={selectedStrategy?.name}
          onNavigateToApprovals={handleJumpToApprovals}
          userAddress={userAddress}
          isConnecting={isConnecting}
          onConnect={connectWallet}
          onDisconnect={disconnectWallet}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-slate-950 to-slate-950">
          <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {selectedStrategy ? (
              <StrategyWorkspace strategy={selectedStrategy} />
            ) : (
              renderL1Content()
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
