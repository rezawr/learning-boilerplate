import { Injectable, Inject } from '@nestjs/common';
import { StatusLogRepository } from 'src/customer-status-logs/adapters/database/status-log.repository';
import {
  PaginatedStatusLogPrincipals,
  StatusLogPrincipal,
  StatusLogRecord,
} from './status-log.model';
import { IStatusLogRepository } from './status-log.repository';
import { SearchOptions } from 'src/common/utils.repository';
import { CustomerStatusLogEntity } from 'src/customer-status-logs/adapters/database/entities/main/status-log.entity';

interface IStatusLogService {
  get(id: number): Promise<StatusLogPrincipal | null>;

  search(
    options: SearchOptions<CustomerStatusLogEntity>,
  ): Promise<PaginatedStatusLogPrincipals>;

  create(record: StatusLogRecord): Promise<StatusLogPrincipal>;
}

@Injectable()
class StatusLogService implements IStatusLogService {
  constructor(
    @Inject(StatusLogRepository) private readonly repo: IStatusLogRepository,
  ) {}

  async get(id: number): Promise<StatusLogPrincipal | null> {
    return await this.repo.get(id);
  }

  async search(
    options: SearchOptions<CustomerStatusLogEntity>,
  ): Promise<PaginatedStatusLogPrincipals> {
    return this.repo.search(options);
  }

  async create(record: StatusLogRecord): Promise<StatusLogPrincipal> {
    return this.repo.create(record);
  }
}

export { StatusLogService };
export type { IStatusLogService };
