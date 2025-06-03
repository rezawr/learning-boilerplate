import { Temporal } from '@js-temporal/polyfill';
import { NotePrincipal } from 'src/notes/domain/models/note.model';

enum CALL_STATUS {
  CONTACTED = 'CONTACTED',
  NO_RESPONSE = 'NO_RESPONSE',
  DECLINED = 'DECLINED',
  BUSY = 'BUSY',
}

enum CALL_RESULT {
  SUCCESSFUL = 'SUCCESSFUL',
  NOT_SUCCESSFUL = 'NOT_SUCCESSFUL',
}

const CALL_LOGS_STATISTICS_KEY_MAPPING: { [key: string]: string } = {
  total_calls: 'totalCalls',
  rm_id: 'userId',
  successful_calls: 'callResults.SUCCESSFUL',
  not_successful_calls: 'callResults.NOT_SUCCESSFUL',
};

interface CallLogsUniqueCount {
  userId: string;
  statusCountRecords: Record<CALL_STATUS, number>;
}

interface CallLogsPerCustomerUniqueCount extends CallLogsUniqueCount {
  customerId: number;
}

interface CallLogsStatistics {
  userId: string;
  userName: string;
  fromDate: Temporal.PlainDateTime | null;
  toDate: Temporal.PlainDateTime | null;
  totalCalls: number;
  callResults: Record<CALL_RESULT, number>;
  callStatusCounts: Record<CALL_STATUS, number>;
}

interface PaginatedCallLogPrincipals {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: CallLogsPrincipal[];
}

class CallLogs {
  constructor(
    readonly principal: CallLogsPrincipal,
    readonly note?: NotePrincipal,
  ) {}
}

class CallLogsPrincipal {
  constructor(
    readonly id: number,
    readonly record: CallLogsRecord,
  ) {}
}

class CallLogsRecord {
  constructor(
    readonly userId: string,
    readonly customerId: number,
    public callStartDate: Temporal.Instant,
    public callStatus: CALL_STATUS,
    public callEndDate?: Temporal.Instant,
    readonly createdAt: Temporal.Instant = Temporal.Now.instant(),
  ) {}

  get duration(): Temporal.Duration {
    return (
      this.callEndDate
        ?.since(this.callStartDate)
        .round({ largestUnit: 'minutes' }) ??
      Temporal.Duration.from({ seconds: 0 })
    );
  }
}

function mapCallStatusToCallResult(callStatus: CALL_STATUS): CALL_RESULT {
  switch (callStatus) {
    case CALL_STATUS.CONTACTED:
      return CALL_RESULT.SUCCESSFUL;
    case CALL_STATUS.NO_RESPONSE:
    case CALL_STATUS.DECLINED:
    case CALL_STATUS.BUSY:
      return CALL_RESULT.NOT_SUCCESSFUL;
  }
}

export {
  CALL_STATUS,
  CALL_RESULT,
  CALL_LOGS_STATISTICS_KEY_MAPPING,
  CallLogs,
  CallLogsPrincipal,
  CallLogsRecord,
  PaginatedCallLogPrincipals,
  CallLogsUniqueCount,
  CallLogsPerCustomerUniqueCount,
  CallLogsStatistics,
  mapCallStatusToCallResult,
};
