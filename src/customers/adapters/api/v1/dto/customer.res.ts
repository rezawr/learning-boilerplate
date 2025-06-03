import { CURRENCY } from 'src/common/currency';
import {
  GTI_ACCOUNT_STATUS,
  MAIN_CUSTOMER_REMARK,
  MAIN_CUSTOMER_STATUS,
} from 'src/customers/domain/models/customer.model';
import { Deposit } from 'src/fundings/domain/models/deposit.model';
import { Withdrawal } from 'src/fundings/domain/models/withdrawal.model';
import { CashInEquityRecord } from 'src/portfolios/domain/models/equity.model';
import { CustomerRmAssignmentRes } from 'src/users/adapters/api/v1/dto/rm.res';

class CustomerPrincipalRes {
  readonly id!: number;
}

class CustomerRes {
  id!: number;
  profile!: ProfileRes;
  kyc?: KycRes;
  // accountSummary?: {
  //   id: string;
  //   accountNumber: string;
  //   status: string;
  //   currency: string;
  //   cash: string;
  //   regtBuyingPower: string;
  //   withdrawableCash: string;
  //   buyingPower: string;
  //   transferableCash: string;
  //   equity: string;
  //   multiplier: string;
  //   portfolioValue: string;
  //   daytradeCount: number;
  //   daytradingBuyingPower: string;
  //   nonMarginableBuyingPower: string;
  //   tradingBlocked: boolean;
  //   transfersBlocked: boolean;
  //   accountBlocked: boolean;
  //   tradeSuspendedByUser: boolean;
  //   shortingEnabled: boolean;
  //   patternDayTrader: boolean;
  // };
  cashUsd?: {
    cashAvailableForTrade: number;
    cashAvailableForWithdrawal: number;
    cashBalance: number;
    currency: CURRENCY;
  };
  cashIdr?: {
    cashAvailableForTrade: number;
    cashAvailableForWithdrawal: number;
    cashBalance: number;
    currency: CURRENCY;
  };
  returnUsd?: {
    totalReturn: number;
    currency: CURRENCY;
    totalReturnPercentage: number;
  };
  returnIdr?: {
    totalReturn: number;
    currency: CURRENCY;
    totalReturnPercentage: number;
  };
  equityUsd?: {
    totalValue: number;
    currency: CURRENCY;
    cash?: CashInEquityRecord;
    stocks?: {
      totalValue: number;
      currency: CURRENCY;
      percentageOfEquity: number;
      breakdown: StockInEquityRes[];
    };
  } | null;
  equityIdr?: {
    totalValue: number;
    currency: CURRENCY;
    cash?: Partial<CashInEquityRecord>;
    stocks?: {
      totalValue: number;
      currency: CURRENCY;
    };
  } | null;
  depositsUsd?: DepositHistoryRes;
  depositsIdr?: Deposit;
  withdrawalsUsd?: WithdrawalHistoryRes;
  withdrawalsIdr?: Withdrawal;
  accountPerformance?: AccountPerformanceRes;
  labels?: LabelRes[];
  stage?: StageRes;
  rms?: CustomerRmAssignmentRes[];
}

class CustomerFundingRes {
  id!: number;
  depositsUsd?: DepositHistoryRes;
  depositsIdr?: Deposit;
  withdrawalsUsd?: WithdrawalHistoryRes;
  withdrawalsIdr?: Withdrawal;
}

class CustomerProfileAndKycRes {
  id!: number;
  profile!: ProfileRes;
  kyc?: KycRes;
  stage?: StageRes;
  labels?: LabelRes[];
}

class CustomerAccountPerformanceRes {
  id!: number;
  accountPerformance?: AccountPerformanceRes | null;
}

class CustomerEquityRes {
  id!: number;
  accountPerformance?: AccountPerformanceRes | null;
  cashUsd?: {
    cashAvailableForTrade: number;
    cashAvailableForWithdrawal: number;
    cashBalance: number;
    currency: CURRENCY;
  } | null;
  cashIdr?: {
    cashAvailableForTrade: number;
    cashAvailableForWithdrawal: number;
    cashBalance: number;
    currency: CURRENCY;
  } | null;
  returnUsd?: {
    totalReturn: number;
    currency: CURRENCY;
    totalReturnPercentage: number;
  } | null;
  returnIdr?: {
    totalReturn: number;
    currency: CURRENCY;
    totalReturnPercentage: number;
  } | null;
  equityUsd?: {
    totalValue: number;
    currency: CURRENCY;
    cash?: CashInEquityRecord;
    stocks?: {
      totalValue: number;
      currency: CURRENCY;
      percentageOfEquity: number;
      breakdown: StockInEquityRes[];
    };
  } | null;
  equityIdr?: {
    totalValue: number;
    currency: CURRENCY;
    cash?: Partial<CashInEquityRecord>;
    stocks?: {
      totalValue: number;
      currency: CURRENCY;
    };
  } | null;
}

interface ProfileRes {
  name: string;
  firstName?: string;
  lastName?: string;
  phoneNumber: string;
  accountStatus?: GTI_ACCOUNT_STATUS;
  gotradeAccountNumber: string;
  active?: boolean;
}

interface LabelRes {
  code: string;
}

interface KycRes {
  id: number;

  // Personal Info
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth?: string | null;
  placeOfBirth?: string | null;
  gender?: string | null;
  maritalStatus?: string | null;

  // Address
  dwCity?: string | null;
  dwProvince?: string | null;
  dwCountry?: string | null;
  homeOwnershipStatus?: string | null;

  // Financial Info
  sourceOfWealth?: string | null;
  investmentObjective?: string | null;
  investmentExperience?: string | null;

  // Risk
  riskScore?: number | null;
  riskLevel?: string | null;
}

// Stocks in Equity
interface StockInEquityRes {
  ticker: string;
  name: string;
  quantity: string;
  costBasis: string;
  marketValue: string;
  // side: string,
  // priorClose: string,
  // availableForTradingQuantity: number,
  averagePrice: string;
  marketPrice: string;
  unrealizedPL: string;
  unrealizedDayPLPercent: string;
  // unrealizedDayPL: string,
  percentageOfEquity: number;
}

// Deposits
interface DepositHistoryRes {
  totalAmount: number;
  currency: CURRENCY;
  totalNumberOfDeposits?: number;
  numberOfLatestDepositsHistory: number;
  latestDepositsHistory?: IndividualDepositHistoryRes[];
}

interface IndividualDepositHistoryRes {
  depositId: number;
  date: string;
  amount: number;
  currency: CURRENCY;
  friendlyStatus: string;
  summary: string;
}

// Withdrawals
interface WithdrawalHistoryRes {
  totalAmount: number;
  currency: CURRENCY;
  totalNumberOfWithdrawals?: number;
  numberOfLatestWithdrawalsHistory: number;
  latestWithdrawalsHistory?: IndividualWithdrawalHistoryRes[];
}

interface IndividualWithdrawalHistoryRes {
  withdrawalId: number;
  date: string;
  amount: number;
  currency: CURRENCY;
  friendlyStatus: string;
  summary: string;
}

// Account Performance
interface AccountPerformanceRes {
  accountId: string;
  startDate: string;
  endDate: string;
  performances: IndividualAccountPerformanceRes[];
}

interface IndividualAccountPerformanceRes {
  date: string;
  value: number;
  currency: CURRENCY;
}

interface StageRes {
  status: MAIN_CUSTOMER_STATUS;
  status_updated_at: string | null;
  last_call_start_date: string | null;
  last_call_end_date: string | null;
  last_call_status: string | null;
  remarks: MAIN_CUSTOMER_REMARK[] | null;
}

export {
  CustomerRes,
  CustomerPrincipalRes,
  IndividualDepositHistoryRes,
  IndividualWithdrawalHistoryRes,
  StockInEquityRes,
  LabelRes,
  CustomerFundingRes,
  CustomerEquityRes,
  CustomerAccountPerformanceRes,
  CustomerProfileAndKycRes,
};
