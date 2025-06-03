import { CURRENCY } from 'src/common/currency';

class AccountPerformancePrincipal {
  accountId: string;
  startDate: string;
  endDate: string;
  performances: AccountPerformanceRecord[];

  constructor(
    accountId: string,
    startDate: string,
    endDate: string,
    performances: AccountPerformanceRecord[],
  ) {
    this.accountId = accountId;
    this.startDate = startDate;
    this.endDate = endDate;
    this.performances = performances;
  }
}

class AccountPerformanceRecord {
  constructor(
    public date: string,
    public equity: number,
    public cash: number,
    public currency: CURRENCY,
  ) {}

  get totalValue(): number {
    return this.equity + this.cash;
  }
}

export { AccountPerformancePrincipal, AccountPerformanceRecord };
