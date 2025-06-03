import { CURRENCY } from 'src/common/currency';
import { DepositHistoryPrincipal } from './deposit.model.js';
import { WithdrawalHistoryPrincipal } from './withdrawal.model.js';

class FundingHistory {
  usdPrincipal: FundingHistoryPrincipal;
  idrPrincipal: FundingHistoryPrincipal;

  constructor(
    usdPrincipal: FundingHistoryPrincipal,
    idrPrincipal: FundingHistoryPrincipal,
  ) {
    this.usdPrincipal = usdPrincipal;
    this.idrPrincipal = idrPrincipal;
  }
}

class FundingHistoryPrincipal {
  userId: number;
  record: FundingHistoryRecord;

  constructor(userId: number, record: FundingHistoryRecord) {
    this.userId = userId;
    this.record = record;
  }
}

class FundingHistoryRecord {
  constructor(
    public deposits: DepositHistoryPrincipal[],
    public withdrawals: WithdrawalHistoryPrincipal[],
    public totalDepositAmount: number,
    public totalWithdrawalAmount: number,
    public currency: CURRENCY,
  ) {}
}

export { FundingHistoryPrincipal, FundingHistoryRecord, FundingHistory };
