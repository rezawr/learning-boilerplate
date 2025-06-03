import { KycPrincipal } from './kyc.model';
import { CashRecord } from 'src/portfolios/domain/models/cash.model';
import { AccountPerformancePrincipal } from 'src/portfolios/domain/models/account-performance.model';
import { Equity } from 'src/portfolios/domain/models/equity.model';
import { Return } from 'src/portfolios/domain/models/portfolio.model';
import { Deposit } from 'src/fundings/domain/models/deposit.model';
import { Withdrawal } from 'src/fundings/domain/models/withdrawal.model';
import { LabelPrincipal } from './label.model';
import { Temporal } from '@js-temporal/polyfill';
import { StatusLogPrincipal } from 'src/customer-status-logs/domain/models/status-log.model';
import { CALL_STATUS } from 'src/call-logs/domain/models/call-logs.model';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';

enum MAIN_CUSTOMER_STATUS {
  NOT_CONTACTED = 'NOT_CONTACTED',
  CONTACTED = 'CONTACTED',
  ONGOING = 'ONGOING',
  COLD = 'COLD',
  WARM = 'WARM',
  HOT = 'HOT',
  INVALID = 'INVALID',
}

enum MAIN_CUSTOMER_REMARK {
  MISMATCH_DATA = 'MISMATCH_DATA',
  BUG_ISSUE = 'BUG_ISSUE',
  NOT_ACTIVE = 'NOT_ACTIVE',
  UNHAPPY = 'UNHAPPY',
  DEPOSIT_ISSUE = 'DEPOSIT_ISSUE',
  WITHDRAWAL_ISSUE = 'WITHDRAWAL_ISSUE',
}

enum CUSTOMER_COLUMN {
  ID = 'id',
  NAME = 'name',
  GOTRADE_ACCOUNT_NUMBER = 'gotradeAccountNumber',
  ACCOUNT_STATUS = 'accountStatus',
  PHONE_NUMBER = 'phoneNumber',
  CLIENT_STATUS = 'status',
  CLIENT_STATUS_UPDATED_AT = 'statusUpdatedAt',
  LAST_CALL_START_DATE = 'lastCallStartDate',
  LAST_CALL_END_DATE = 'lastCallEndDate',
  LAST_CALL_STATUS = 'lastCallStatus',
  LABELS = 'labels',
  RM_NAME = 'rmName',
  KYC_FIRST_NAME = 'kycFirstName',
  KYC_LAST_NAME = 'kycLastName',
}

enum MAIN_CUSTOMER_COLUMN {
  ID = 'id',
  CLIENT_STATUS = 'status',
  CLIENT_STATUS_UPDATED_AT = 'statusUpdatedAt',
  LAST_CALL_START_DATE = 'lastCallStartDate',
  LAST_CALL_END_DATE = 'lastCallEndDate',
  LAST_CALL_STATUS = 'lastCallStatus',
}

enum PORTFOLIO_COLUMN {
  EQUITY_USD = 'equityUsd',
  EQUITY_IDR = 'equityIdr',
}

enum GTI_CUSTOMER_COLUMN {
  ID = 'id',
  NAME = 'name',
  GOTRADE_ACCOUNT_NUMBER = 'gotradeAccountNumber',
  ACCOUNT_STATUS = 'accountStatus',
  PHONE_NUMBER = 'phoneNumber',
  LABELS = 'labels',
}

enum GTI_ACCOUNT_STATUS {
  LEAD = 'Lead',
  INCOMPLETE = 'Incomplete',
  DEMO = 'Demo',
  PENDING = 'Pending',
  OPEN = 'Open',
  RESTRICTED = 'Restricted',
  CLOSED = 'Closed',
}

enum KYC_COLUMN {
  FIRST_NAME = 'firstName',
  LAST_NAME = 'lastName',
}

const VALID_GTI_ACCOUNT_STATUS_TO_ACCESS_ACCOUNT_SUMMARY = [
  GTI_ACCOUNT_STATUS.OPEN,
  GTI_ACCOUNT_STATUS.RESTRICTED,
  GTI_ACCOUNT_STATUS.CLOSED,
];

interface PaginatedCustomers {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  customers: Customer[];
}

class Customer {
  readonly gtiCustomerPrincipal: GtiCustomerPrincipal;
  readonly mainCustomerPrincipal: MainCustomerPrincipal | null;
  readonly kycPrincipal: KycPrincipal | null;
  // readonly accountSummaryPrincipal: AccountSummaryPrincipal | null;
  readonly cashUsd: CashRecord | null;
  readonly cashIdr: CashRecord | null;
  readonly equityUsd: Equity | null;
  readonly equityIdr: Equity | null;
  readonly returnUsd: Return | null;
  readonly returnIdr: Return | null;
  readonly depositsUsd: Deposit | null;
  readonly depositsIdr: Deposit | null;
  readonly withdrawalsUsd: Withdrawal | null;
  readonly withdrawalsIdr: Withdrawal | null;
  readonly accountPerformance: AccountPerformancePrincipal | null;
  readonly labelsPrincipal: LabelPrincipal[] | null;
  readonly rms: CustomerRmAssignmentRecord[] | null;

  public customerStatusHistory: StatusLogPrincipal[] | null;

  constructor({
    gtiCustomerPrincipal,
    mainCustomerPrincipal = null,
    kycPrincipal = null,
    // accountSummaryPrincipal = null,
    cashUsd = null,
    cashIdr = null,
    equityUsd = null,
    equityIdr = null,
    returnUsd = null,
    returnIdr = null,
    depositsUsd = null,
    depositsIdr = null,
    withdrawalsUsd = null,
    withdrawalsIdr = null,
    accountPerformance = null,
    labelsPrincipal = null,
    customerStatusHistory = null,
    rms = null,
  }: {
    gtiCustomerPrincipal: GtiCustomerPrincipal;
    mainCustomerPrincipal?: MainCustomerPrincipal | null;
    kycPrincipal?: KycPrincipal | null;
    // accountSummaryPrincipal?: AccountSummaryPrincipal | null;
    cashUsd?: CashRecord | null;
    cashIdr?: CashRecord | null;
    equityUsd?: Equity | null;
    equityIdr?: Equity | null;
    returnUsd?: Return | null;
    returnIdr?: Return | null;
    depositsUsd?: Deposit | null;
    depositsIdr?: Deposit | null;
    withdrawalsUsd?: Withdrawal | null;
    withdrawalsIdr?: Withdrawal | null;
    accountPerformance?: AccountPerformancePrincipal | null;
    labelsPrincipal?: LabelPrincipal[] | null;
    customerStatusHistory?: StatusLogPrincipal[] | null;
    rms?: CustomerRmAssignmentRecord[] | null;
  }) {
    this.gtiCustomerPrincipal = gtiCustomerPrincipal;
    this.mainCustomerPrincipal = mainCustomerPrincipal;
    this.kycPrincipal = kycPrincipal;
    // this.accountSummaryPrincipal = accountSummaryPrincipal;
    this.cashUsd = cashUsd;
    this.cashIdr = cashIdr;
    this.equityUsd = equityUsd;
    this.equityIdr = equityIdr;
    this.returnUsd = returnUsd;
    this.returnIdr = returnIdr;
    this.depositsUsd = depositsUsd;
    this.depositsIdr = depositsIdr;
    this.withdrawalsUsd = withdrawalsUsd;
    this.withdrawalsIdr = withdrawalsIdr;
    this.accountPerformance = accountPerformance;
    this.labelsPrincipal = labelsPrincipal;
    this.customerStatusHistory = customerStatusHistory;
    this.rms = rms;
  }
}

class CustomerFunding {
  readonly depositsUsd: Deposit | null;
  readonly depositsIdr: Deposit | null;
  readonly withdrawalsUsd: Withdrawal | null;
  readonly withdrawalsIdr: Withdrawal | null;
  constructor({
    depositsUsd = null,
    depositsIdr = null,
    withdrawalsUsd = null,
    withdrawalsIdr = null,
  }: {
    depositsUsd?: Deposit | null;
    depositsIdr?: Deposit | null;
    withdrawalsUsd?: Withdrawal | null;
    withdrawalsIdr?: Withdrawal | null;
  }) {
    this.depositsUsd = depositsUsd;
    this.depositsIdr = depositsIdr;
    this.withdrawalsUsd = withdrawalsUsd;
    this.withdrawalsIdr = withdrawalsIdr;
  }
}

class CustomerEquity {
  readonly cashUsd: CashRecord | null;
  readonly cashIdr: CashRecord | null;
  readonly equityUsd: Equity | null;
  readonly equityIdr: Equity | null;
  readonly returnUsd: Return | null;
  readonly returnIdr: Return | null;
  constructor({
    cashUsd = null,
    cashIdr = null,
    equityUsd = null,
    equityIdr = null,
    returnUsd = null,
    returnIdr = null,
  }: {
    cashUsd?: CashRecord | null;
    cashIdr?: CashRecord | null;
    equityUsd?: Equity | null;
    equityIdr?: Equity | null;
    returnUsd?: Return | null;
    returnIdr?: Return | null;
  }) {
    this.cashUsd = cashUsd;
    this.cashIdr = cashIdr;
    this.equityUsd = equityUsd;
    this.equityIdr = equityIdr;
    this.returnUsd = returnUsd;
    this.returnIdr = returnIdr;
  }
}

class CustomerProfileAndKyc {
  readonly gtiCustomerPrincipal: GtiCustomerPrincipal;
  readonly mainCustomerPrincipal: MainCustomerPrincipal | null;
  readonly kycPrincipal: KycPrincipal | null;
  readonly labelsPrincipal: LabelPrincipal[] | null;
  constructor({
    gtiCustomerPrincipal,
    mainCustomerPrincipal = null,
    kycPrincipal = null,
    labelsPrincipal = null,
  }: {
    gtiCustomerPrincipal: GtiCustomerPrincipal;
    mainCustomerPrincipal?: MainCustomerPrincipal | null;
    kycPrincipal?: KycPrincipal | null;
    labelsPrincipal?: LabelPrincipal[] | null;
  }) {
    this.gtiCustomerPrincipal = gtiCustomerPrincipal;
    this.mainCustomerPrincipal = mainCustomerPrincipal;
    this.kycPrincipal = kycPrincipal;
    this.labelsPrincipal = labelsPrincipal;
  }
}

class CustomerAccountPerformance {
  readonly accountPerformance: AccountPerformancePrincipal | null;
  constructor({
    accountPerformance = null,
  }: {
    accountPerformance?: AccountPerformancePrincipal | null;
  }) {
    this.accountPerformance = accountPerformance;
  }
}

class GtiCustomerPrincipal {
  constructor(
    readonly id: number,
    readonly record: GtiCustomerRecord,
  ) {}
}

class GtiCustomerRecord {
  constructor(
    public name: string,
    public firstName: string,
    public lastName: string,
    public email: string,
    public phoneNumber: string,
    public accountStatus: GTI_ACCOUNT_STATUS,
    public gotradeAccountNumber: string,
    public active: boolean,
    public alpacaUserId: string | null,
  ) {}

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}

class MainCustomerPrincipal {
  constructor(
    readonly id: number,
    readonly record: MainCustomerRecord,
  ) {}
}

class MainCustomerRecord {
  constructor(
    public status: string = MAIN_CUSTOMER_STATUS.NOT_CONTACTED,
    public statusUpdatedAt?: Temporal.Instant,
    public lastCallStartDate?: Temporal.Instant,
    public lastCallEndDate?: Temporal.Instant,
    public lastCallStatus?: CALL_STATUS,
    public remarks?: MAIN_CUSTOMER_REMARK[],
  ) {}

  get lastCallDuration(): Temporal.Duration {
    if (this.lastCallStartDate && this.lastCallEndDate)
      return this.lastCallEndDate
        .since(this.lastCallStartDate)
        .round({ largestUnit: 'minutes' });

    return Temporal.Duration.from({ seconds: 0 });
  }
}

function checkAccountSummaryExistenceByStatus(status: GTI_ACCOUNT_STATUS) {
  return VALID_GTI_ACCOUNT_STATUS_TO_ACCESS_ACCOUNT_SUMMARY.includes(status);
}

export {
  // CLASS
  Customer,
  GtiCustomerPrincipal,
  GtiCustomerRecord,
  MainCustomerPrincipal,
  MainCustomerRecord,
  CustomerAccountPerformance,
  CustomerEquity,
  CustomerFunding,
  CustomerProfileAndKyc,

  // CONSTANT
  MAIN_CUSTOMER_STATUS,
  MAIN_CUSTOMER_REMARK,
  CUSTOMER_COLUMN,
  MAIN_CUSTOMER_COLUMN,
  GTI_CUSTOMER_COLUMN,
  GTI_ACCOUNT_STATUS,
  KYC_COLUMN,
  PORTFOLIO_COLUMN,

  // FUNCTION
  checkAccountSummaryExistenceByStatus,
};

export type { PaginatedCustomers };
