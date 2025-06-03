import { CURRENCY } from 'src/common/currency';
import { CashRecord } from './cash.model';
import { Equity } from './equity.model';
import { Order } from './order.model';

class Portfolio {
  portfolioPrincipal: PortfolioPrincipal;

  constructor(portfolioPrincipal: PortfolioPrincipal) {
    this.portfolioPrincipal = portfolioPrincipal;
  }
}

class PortfolioPrincipal {
  accountId: string;
  record: PortfolioRecord;

  constructor(accountId: string, record: PortfolioRecord) {
    this.accountId = accountId;
    this.record = record;
  }
}

class PortfolioRecord {
  constructor(
    public tradingType: string,
    public accountNo: string,
    public cashUsd: CashRecord,
    public cashIdr: CashRecord,
    public equityUsd: Equity,
    public equityIdr: Equity,
    public pendingOrders: Order[],
    public totalDepositUsd: number,
    public totalDepositIdr: number,
    public totalWithdrawalUsd: number,
    public totalWithdrawalIdr: number,
    public returnUsd: Return,
    public returnIdr: Return,
  ) {}
}

class Return {
  constructor(
    public totalReturn: number,
    public currency: CURRENCY,
    public totalReturnPercentage: number,
  ) {}
}

export { Portfolio, PortfolioRecord, PortfolioPrincipal, Return };
