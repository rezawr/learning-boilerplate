import { CURRENCY } from 'src/common/currency';

enum WITHDRAWAL_FRIENDLY_STATUS {
  PROCESSING = 'Processing 💸',
  SUCCESS = 'Success ✅',
  CANCELLED = 'Cancelled ❌',
}

class Withdrawal {
  totalAmount: number;
  currency: CURRENCY;
  totalNumberOfWithdrawals: number;
  withdrawalHistory: WithdrawalHistoryPrincipal[] | undefined;

  constructor(
    currency: CURRENCY,
    totalWithdrawalAmount?: number,
    totalNumberOfWithdrawals?: number,
    withdrawalHistory?: WithdrawalHistoryPrincipal[],
  ) {
    if (totalWithdrawalAmount === undefined || totalWithdrawalAmount === null) {
      this.totalAmount = 0;

      // if ( withdrawals.length > 0) {
      //   this.totalAmount = withdrawals.reduce(
      //     (accumulator, withdrawal) => accumulator + withdrawal.amount,
      //     0,
      //   );
      // }
    } else {
      this.totalAmount = totalWithdrawalAmount;
    }
    this.currency = currency;

    this.totalNumberOfWithdrawals =
      totalNumberOfWithdrawals === undefined ||
      totalNumberOfWithdrawals === null
        ? 0
        : totalNumberOfWithdrawals;
    this.withdrawalHistory = withdrawalHistory;
  }
}

class WithdrawalHistoryPrincipal {
  id: number;
  record: WithdrawalHistoryRecord;

  constructor(id: number, record: WithdrawalHistoryRecord) {
    this.id = id;
    this.record = record;
  }
}

class WithdrawalHistoryRecord {
  constructor(
    public createdAtDate: string,
    public amount: number,
    public currency: CURRENCY,
    public friendlyStatus: string,
    public summary: string,
  ) {}
}

// class Withdrawal {
//   withdrawalPrincipal: WithdrawalPrincipal;

//   constructor(withdrawalPrincipal: WithdrawalPrincipal) {
//     this.withdrawalPrincipal = withdrawalPrincipal;
//   }
// }

// class WithdrawalRecord {
//   constructor(
//   ) {}

// }

// class WithdrawalPrincipal {
//   id: number;
//   record: WithdrawalRecord;

//   constructor(id: number, record: WithdrawalRecord) {
//     this.id = id;
//     this.record = record;
//   }
// }

export {
  WITHDRAWAL_FRIENDLY_STATUS,
  Withdrawal,
  WithdrawalHistoryPrincipal,
  WithdrawalHistoryRecord,
};
