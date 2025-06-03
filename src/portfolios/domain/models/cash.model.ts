import { CURRENCY } from 'src/common/currency';

class CashRecord {
  constructor(
    // public unsettledCash: number,
    // public settledCash: number,
    // public reservedWithdrawableCash: number,
    // public reservedBuyOrderCash: number,

    public cashAvailableForTrade: number,
    public cashAvailableForWithdrawal: number,
    public cashBalance: number,
    public currency: CURRENCY,
  ) {}
}

export { CashRecord };
