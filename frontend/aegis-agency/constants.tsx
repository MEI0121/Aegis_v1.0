
import React from 'react';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  Briefcase,
  Zap,
  ArrowRight,
  BrainCircuit,
  Repeat
} from 'lucide-react';
import { Strategy, DashboardTab } from './types';

export const COLORS = {
  primary: '#3b82f6',
  secondary: '#10b981',
  accent: '#8b5cf6',
  danger: '#ef4444',
  bg: '#030712',
  card: '#111827',
  border: '#1f2937'
};

export const NAVIGATION_ITEMS = [
  { id: DashboardTab.DASHBOARD, name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: DashboardTab.TREASURY, name: 'Treasury', icon: <Briefcase size={20} /> },
  { id: DashboardTab.COMPLIANCE, name: 'Compliance', icon: <ShieldCheck size={20} /> },
];

export interface StrategyTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
}

export const AI_STRATEGY_TEMPLATES: StrategyTemplate[] = [
  { 
    id: 't1', 
    name: 'Arbitrage Bot v1.0', 
    description: 'High-frequency cross-DEX price gap capture on Cronos.', 
    icon: <Repeat size={16} /> 
  },
  { 
    id: 't2', 
    name: 'Stablecoin Yield Optimizer', 
    description: 'Risk-adjusted delta-neutral farming across VVS/Tectonic.', 
    icon: <Zap size={16} /> 
  },
  { 
    id: 't3', 
    name: 'Cross-chain Liquidity Provider', 
    description: 'Autonomous management of bridged asset liquidity pools.', 
    icon: <ArrowRight size={16} /> 
  },
  { 
    id: 't4', 
    name: 'Sentiment Alpha Engine', 
    description: 'Processing social signals for high-momentum token entry.', 
    icon: <BrainCircuit size={16} /> 
  }
];

export const MOCK_STRATEGIES: Strategy[] = [
  {
    id: 's1',
    name: 'Cronos Yield Aggregator',
    description: 'Dynamic allocation across Tectonic and VVS to maximize stablecoin APY using x402 autonomous permissioning.',
    apy: 12.5,
    risk: 'Low',
    status: 'Running',
    aum: 2450000,
    tags: ['LOW RISK', 'STABLECOIN'],
    hasProposal: true,
    notification: '1 Pending Proposal',
    expiry: '14m',
    assets: 'WBTC / USDC / PAXG',
    trend: [30, 40, 35, 50, 45, 60, 55],
    contract: '0x8FFd4Ac417de9A265826F0f4ddFA37C0a3e2656A',
    cashRatio: '5.2%',
    sharpeRatio: '1.8',
    allocations: [
      {
        categoryName: "WBTC Series",
        weight: 30,
        isHighRisk: false,
        items: [
          { symbol: 'WBTC', name: 'Wrapped BTC (Native)', price: '$98,240', change24h: '+2.4%', value: '$442,082', weight: '18.0%', icon: '₿' },
          { symbol: 'tWBTC', name: 'Tectonic Supply Receipt', price: '$98,240', change24h: '+0.1%', value: '$196,481', weight: '8.0%', icon: 'T' },
          { symbol: 'W-U LP', name: 'VVS LP Token (Farming)', price: 'N/A', change24h: '0.0%', value: '$98,240', weight: '4.0%', icon: 'V' }
        ]
      },
      {
        categoryName: "vCRO Series",
        weight: 25,
        isHighRisk: false,
        items: [
          { symbol: 'vCRO', name: 'Veno Liquid Staking CRO', price: '$0.135', change24h: '+1.2%', value: '$405,000', weight: '16.5%', icon: 'V' },
          { symbol: 'WCRO', name: 'Wrapped CRO', price: '$0.120', change24h: '+0.5%', value: '$180,000', weight: '7.3%', icon: 'C' },
          { symbol: 'VVS', name: 'VVS Reward Token', price: '$0.000004', change24h: '-1.2%', value: '$29,400', weight: '1.2%', icon: 'V' }
        ]
      },
      {
        categoryName: "PAXG Series",
        weight: 10,
        isHighRisk: false,
        items: [
          { symbol: 'PAXG', name: 'Paxos Gold (RWA)', price: '$2,650', change24h: '+0.8%', value: '$212,000', weight: '8.6%', icon: 'G' },
          { symbol: 'tPAXG', name: 'Tectonic Supply PAXG', price: '$2,650', change24h: '0.0%', value: '$33,125', weight: '1.4%', icon: 'T' }
        ]
      },
      {
        categoryName: "USDC Series",
        weight: 35,
        isHighRisk: false,
        items: [
          { symbol: 'USDC', name: 'USD Coin (Native)', price: '$1.000', change24h: '0.0%', value: '$500,000', weight: '20.4%', icon: '$' },
          { symbol: 'USDT', name: 'Tether USD', price: '$1.001', change24h: '+0.1%', value: '$250,250', weight: '10.2%', icon: '₮' },
          { symbol: 'DAI', name: 'Dai Stablecoin', price: '$0.999', change24h: '0.0%', value: '$103,422', weight: '4.4%', icon: 'D' }
        ]
      }
    ],
    rules: [
      { id: 'r1', text: 'Single Asset Cap < 50%', status: 'passed' },
      { id: 'r2', text: 'Stop-Loss Trigger @ -15%', status: 'passed' },
      { id: 'r3', text: 'Allowed DEXs: VVS, Tectonic', status: 'passed' }
    ]
  },
  {
    id: 's2',
    name: 'ETH Leverage Max',
    description: 'High-exposure 3x long positioning using Fulcrom perpetuals.',
    apy: 45.2,
    risk: 'High',
    status: 'Running',
    aum: 850000,
    tags: ['HIGH RISK', 'LEVERAGE 3x'],
    hasProposal: true,
    notification: '1 Pending Proposal',
    expiry: 'Rebalance',
    assets: 'ETH / CRO',
    trend: [60, 50, 70, 40, 80, 65, 90],
    contract: '0x32...e8d1',
    cashRatio: '12.0%',
    sharpeRatio: '0.9',
    allocations: [
      {
        categoryName: "ETH Exposure",
        weight: 76,
        isHighRisk: true,
        items: [
          { symbol: 'ETH', name: 'Ethereum', price: '$3,420', change24h: '+4.5%', value: '$650,000', weight: '76.4%', icon: 'Ξ' }
        ]
      },
      {
        categoryName: "CRO Collateral",
        weight: 24,
        isHighRisk: false,
        items: [
          { symbol: 'CRO', name: 'Cronos', price: '$0.15', change24h: '+1.2%', value: '$200,000', weight: '23.6%', icon: 'C' }
        ]
      }
    ],
    rules: [
      { id: 'r1', text: 'Max Leverage < 5x', status: 'passed' },
      { id: 'r2', text: 'Auto-liquidation @ 85%', status: 'passed' }
    ]
  },
  {
    id: 's3',
    name: 'Meme Momentum Bot',
    description: 'Sentiment-based high-frequency trading for emerging Cronos tokens.',
    apy: -15.4,
    risk: 'Speculative',
    status: 'Attention',
    aum: 120000,
    tags: ['SPECULATIVE', 'AI SENTIMENT'],
    hasProposal: true,
    notification: 'High Risk Action Detected',
    expiry: 'NOW',
    assets: 'DOGE / ELON',
    trend: [80, 70, 90, 60, 40, 30, 20],
    contract: '0xde...6621',
    cashRatio: '1.5%',
    sharpeRatio: '-0.4',
    allocations: [
      {
        categoryName: "DOGE Series",
        weight: 60,
        isHighRisk: true,
        items: [
          { symbol: 'DOGE', name: 'Dogecoin', price: '$0.38', change24h: '-8.5%', value: '$72,000', weight: '60.0%', icon: 'D' }
        ]
      },
      {
        categoryName: "Shibarium Spec",
        weight: 30,
        isHighRisk: true,
        items: [
          { symbol: 'SHIB', name: 'Shiba Inu', price: '$0.00002', change24h: '-2.1%', value: '$36,000', weight: '30.0%', icon: 'S' }
        ]
      },
      {
        categoryName: "CASH",
        weight: 10,
        isHighRisk: false,
        items: [
          { symbol: 'USDC', name: 'USD Coin', price: '$1.00', change24h: '0.0%', value: '$12,000', weight: '10.0%', icon: '$' }
        ]
      }
    ],
    rules: [
      { id: 'r1', text: 'High-Risk Asset Cap < 5%', status: 'failed' },
      { id: 'r2', text: 'Sentiment Floor > 0.5', status: 'warning' }
    ]
  }
];
