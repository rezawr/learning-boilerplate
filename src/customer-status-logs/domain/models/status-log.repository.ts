import { SearchOptions } from 'src/common/utils.repository';
import { CustomerStatusLogEntity } from 'src/customer-status-logs/adapters/database/entities/main/status-log.entity';
import {
  StatusLogRecord,
  StatusLogPrincipal,
  PaginatedStatusLogPrincipals,
} from './status-log.model';

interface IStatusLogRepository {
  get(id: number): Promise<StatusLogPrincipal | null>;

  search(
    options: SearchOptions<CustomerStatusLogEntity>,
  ): Promise<PaginatedStatusLogPrincipals>;

  create(record: StatusLogRecord): Promise<StatusLogPrincipal>;
}

export type { IStatusLogRepository };
