class AccountSummary {
  constructor(principal: AccountSummaryPrincipal) {
    this.principal = principal;
  }
  principal: AccountSummaryPrincipal;
}

class AccountSummaryRecord {
  constructor(
    public accountNumber: string,
    public status: string,
    public currency: string,
    public cash: string,
    public regtBuyingPower: string,
    public withdrawableCash: string,
    public buyingPower: string,
    public transferableCash: string,
    public equity: string,
    public multiplier: string,
    public portfolioValue: string,
    public daytradeCount: number,
    public daytradingBuyingPower: string,
    public nonMarginableBuyingPower: string,
    public tradingBlocked: boolean,
    public transfersBlocked: boolean,
    public accountBlocked: boolean,
    public tradeSuspendedByUser: boolean,
    public shortingEnabled: boolean,
    public patternDayTrader: boolean,
  ) {}

  get pendingBuyAmount(): string {
    return (parseFloat(this.cash) - parseFloat(this.regtBuyingPower)).toFixed(
      2,
    );
  }

  // get totalReturn(): string {
  //   return (
  //     parseFloat(this.totalPortfolio) -
  //     netDeposit
  //   ).toFixed(2);
  // }
}

class AccountSummaryPrincipal {
  id: string;
  record: AccountSummaryRecord;

  constructor(id: string, record: AccountSummaryRecord) {
    this.id = id;
    this.record = record;
  }
}

export { AccountSummary, AccountSummaryRecord, AccountSummaryPrincipal };
