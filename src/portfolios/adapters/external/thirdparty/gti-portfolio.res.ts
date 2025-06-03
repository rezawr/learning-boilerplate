// Account Summary
interface GtiAccountSummaryRes {
  accountSummary: {
    accountID: string;
    accountNo: string;
    tradingType: string;
    lastUpdated: string;
    cash: CashInfo;
    cashIdr: CashInfo;
    margin: null; // You can replace `null` with a specific type if needed
    violations: Violations;
    equity: EquityInfo;
    equityIdr: EquityInfo;
    orders: any[]; // You can replace `any` with a specific type if needed
    transactions: any[]; // You can replace `any` with a specific type if needed
    deposit: number;
    depositIdr: string;
    withdrawal: number;
    withdrawalIdr: number;
    totalReturns: TotalReturns;
    totalReturnsIdr: TotalReturns;
    exchangeRate: number;
  };
}

interface CashInfo {
  cashAvailableForTrade: number;
  cashAvailableForWithdrawalBeforeFees: number;
  cashBalance: number;
  noBuyingPowerReason: null | any; // You can replace `any` with a specific type if needed
  cashSettlement: any[]; // You can replace `any` with a specific type if needed
  pendingPaymentsAmount: number;
}

interface EquityPosition {
  symbol: string;
  instrumentID: string;
  openQty: string;
  costBasis: string;
  marketValue: string;
  side: 'B' | 'S'; // Assuming 'B' for Buy and 'S' for Sell
  priorClose: string;
  availableForTradingQty: number;
  avgPrice: string;
  mktPrice: string;
  unrealizedPL: string;
  unrealizedDayPLPercent: string;
  unrealizedDayPL: string;
  name: string;
  percentageOfEquity: number;
}

interface Violations {
  goodFaithViolations: any; // You can replace `any` with a specific type if needed
  patternDayTrades: null | any; // You can replace `any` with a specific type if needed
  details: null | any; // You can replace `any` with a specific type if needed
}

interface EquityInfo {
  equityValue: number;
  equityPositions: EquityPosition[];
}

interface TotalReturns {
  dollarValue: number;
  percentageValue: number;
}

// Account Performance
interface GtiAccountPerformanceRes {
  accountId: string;
  accountNo: string;
  startDate: string;
  endDate: string;
  lastUpdated: string;
  cdnUpdatedAt: string;
  performance: AccountPerformance[];
}

interface AccountPerformance {
  realizedDayPL: number;
  unrealizedDayPL: number;
  cumRealizedPL: number;
  date: string;
  equity: number;
  cash: number;
  deposits: number;
  withdrawals: number;
  fees: number;
}

export type { GtiAccountSummaryRes, GtiAccountPerformanceRes };
