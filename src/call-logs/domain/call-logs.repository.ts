import { SearchOptions } from 'src/common/utils.repository';
import { CallLogsEntity } from '../adapters/database/entities/main/call-logs.entity';
import {
  CallLogsPrincipal,
  CallLogsRecord,
  PaginatedCallLogPrincipals,
} from './models/call-logs.model';
import {
  CallLogCount,
  CallLogPerCustomerCount,
} from '../adapters/database/call-logs.repository';

interface ICallLogsRepository {
  get(id: number): Promise<CallLogsPrincipal | null>;

  search(
    options: SearchOptions<CallLogsEntity>,
  ): Promise<PaginatedCallLogPrincipals>;

  create(callLogs: CallLogsRecord): Promise<CallLogsPrincipal>;

  getUniqueCount(
    rmId: string[],
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogCount[]>;

  getPerCustomerUniqueCount(rmId: string): Promise<CallLogPerCustomerCount[]>;
}

export type { ICallLogsRepository };
