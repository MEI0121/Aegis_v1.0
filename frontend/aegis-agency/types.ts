
export interface AssetHolding {
  symbol: string;
  name: string;
  price: string;
  change24h: string;
  value: string;
  weight: string;
  icon: string;
}

export interface AllocationCategory {
  categoryName: string;
  weight: number;
  isHighRisk: boolean;
  items: AssetHolding[];
}

export interface ComplianceRule {
  id: string;
  text: string;
  status: 'passed' | 'warning' | 'failed';
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  apy: number;
  risk: 'Low' | 'Medium' | 'High' | 'Speculative';
  status: 'Running' | 'Paused' | 'Attention' | 'Pending';
  aum: number;
  tags: string[];
  hasProposal: boolean;
  notification: string;
  expiry?: string;
  assets: string;
  trend: number[];
  contract: string;
  cashRatio: string;
  sharpeRatio: string;
  allocations: AllocationCategory[];
  rules: ComplianceRule[];
}

export type AgentState = 'MONITORING' | 'EVALUATING' | 'SIMULATING' | 'EXECUTING' | 'PAUSED_BY_CONSTRAINT' | 'HALTED';

export enum DashboardTab {
  DASHBOARD = 'overview',
  TREASURY = 'treasury',
  COMPLIANCE = 'compliance'
}

export enum DashboardSubTab {
  PORTFOLIO_VIEW = 'portfolio_view',
  PENDING_APPROVALS = 'pending_approvals'
}

export enum WorkspaceTab {
  OVERVIEW = 'strategy_overview',
  AGENT_BRAIN = 'agent_brain',
  AUDIT_LOG = 'audit_log',
  VAULT_RISK = 'vault_risk'
}

export interface WalletState {
  address: string | null;
  chainId: string | null;
  isConnected: boolean;
}
