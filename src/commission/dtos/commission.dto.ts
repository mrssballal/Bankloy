// commission.dto.ts
export interface AgentCommissionKPI {
  agentId: string;
  email: string;
  phone: string;
  agentUserType: string;
  totalCommission: number;
  commissionForLoans: number;
  commissionForSavings: number;
  commissionCards: number;
  commissionInsurance: number;
  referredAmount: number;
  referredRewardStatus: string;
}

export interface CommissionSummary {
  totalAgents: number;
  aggregatedCommission: {
    total: number;
    loans: number;
    savings: number;
    cards: number;
    insurance: number;
  };
  agents: AgentCommissionKPI[];
}

export interface ProductBreakdown {
  product: string;
  totalAgents: number;
  averageCommission: number;
  totalCommission: number;
}

export interface ProductWiseCommissionData {
  products: {
    loans: number;
    savings: number;
    cards: number;
    insurance: number;
  };
  breakdown: ProductBreakdown[];
}
