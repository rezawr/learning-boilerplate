import { CURRENCY } from 'src/common/currency';

enum DEPOSIT_STATUS {
  CREATED_BUT_NOT_SENT_TO_VENDOR = 'CreatedButNotSentToVendor',
  PENDING = 'Pending',
  PAID_VA = 'PaidVa',
  PAID_FIRST_PAYMENT_GATEWAY = 'PaidFirstPaymentGateway',
  PAID = 'Paid',
  DISBURSING = 'Disbursing',
  DISBURSED = 'Disbursed',
  SUCCESS = 'Success',
  CANCELLED = 'Cancelled',
  ERROR = 'Error',
  EXPIRED = 'Expired',
}

class Deposit {
  totalAmount: number;
  currency: CURRENCY;
  totalNumberOfDeposits: number;
  depositHistory: DepositHistoryPrincipal[] | undefined;

  constructor(
    currency: CURRENCY,
    totalDepositAmount?: number,
    totalNumberOfDeposits?: number,
    depositHistory?: DepositHistoryPrincipal[],
  ) {
    if (totalDepositAmount === undefined || totalDepositAmount === null) {
      this.totalAmount = 0;

      // if ( deposits.length > 0) {
      //   this.totalAmount = deposits.reduce(
      //     (accumulator, deposit) => accumulator + deposit.amount,
      //     0,
      //   );
      // }
    } else {
      this.totalAmount = totalDepositAmount;
    }
    this.currency = currency;

    this.totalNumberOfDeposits =
      totalNumberOfDeposits === undefined || totalNumberOfDeposits === null
        ? 0
        : totalNumberOfDeposits;
    this.depositHistory = depositHistory;
  }
}

class DepositHistoryPrincipal {
  id: number;
  record: DepositHistoryRecord;

  constructor(id: number, record: DepositHistoryRecord) {
    this.id = id;
    this.record = record;
  }
}

class DepositHistoryRecord {
  constructor(
    public confirmedAtDate: string,
    public amount: string,
    public currency: CURRENCY,
    public status: string,
    public friendlyStatus: string,
    public summary: string,
  ) {}
}

// class Deposit {
//   depositPrincipal: DepositPrincipal;

//   constructor(depositPrincipal: DepositPrincipal) {
//     this.depositPrincipal = depositPrincipal;
//   }
// }

// class DepositRecord {
//   constructor(
//   ) {}

// }

// class DepositPrincipal {
//   id: number;
//   record: DepositRecord;

//   constructor(id: number, record: DepositRecord) {
//     this.id = id;
//     this.record = record;
//   }
// }

export {
  DEPOSIT_STATUS,
  Deposit,
  DepositHistoryPrincipal,
  DepositHistoryRecord,
};
