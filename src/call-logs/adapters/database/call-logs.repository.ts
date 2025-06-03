import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/postgresql';
import { CallLogsDataMapper } from './call-logs.mapper';
import { ICallLogsRepository } from '../../domain/call-logs.repository';
import {
  CallLogsPrincipal,
  CallLogsRecord,
  PaginatedCallLogPrincipals,
} from '../../domain/models/call-logs.model';
import { CallLogsEntity } from './entities/main/call-logs.entity';
import { SearchOptions } from 'src/common/utils.repository';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

interface CallLogCount {
  user_id: string;
  user_name: string;
  call_status: string;
  call_logs_count: number;
  from_date: string;
  to_date: string;
}

interface CallLogPerCustomerCount extends CallLogCount {
  customer_id: number;
}

@Injectable()
export class CallLogsRepository implements ICallLogsRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(CallLogsDataMapper)
    private readonly mapper: CallLogsDataMapper,
  ) {}

  async get(id: number): Promise<CallLogsPrincipal | null> {
    const callLogs = await this.db.findOne(CallLogsEntity, id);
    if (!callLogs) return null;
    return this.mapper.toPrincipal(callLogs);
  }

  async search(
    options: SearchOptions<CallLogsEntity>,
  ): Promise<PaginatedCallLogPrincipals> {
    const { filters = {}, orderBy, limit, offset, fields } = options;

    const [data, totalRecords] = await this.db.findAndCount(
      CallLogsEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
        populate: ['customer'],
      },
    );

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecords / limit);
    const principals = data.map(d => this.mapper.toPrincipal(d));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: principals,
    };
  }

  async create(record: CallLogsRecord): Promise<CallLogsPrincipal> {
    const customerReference = this.db.getReference(
      MainCustomerEntity,
      record.customerId,
    );

    const data = this.mapper.fromRecord(customerReference, record);

    this.db.create(CallLogsEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toPrincipal(data);
  }

  async getUniqueCount(
    rmIds: string[],
    fromDate: Date | null,
    toDate: Date | null,
  ): Promise<CallLogCount[]> {
    let subQuery = `
        SELECT
          user_id,
          call_status,
          CAST(COUNT(*) AS INT) as call_logs_count,
          MIN(call_start_date) AS from_date,
          MAX(call_start_date) AS to_date
        FROM call_logs
        WHERE user_id IN (?)
    `;

    const queryParams: (string | string[])[] = [rmIds];

    if (fromDate) {
      subQuery += ` AND call_start_date >= ?`;
      queryParams.push(fromDate.toISOString());
    }
    if (toDate) {
      subQuery += ` AND call_start_date <= ?`;
      queryParams.push(toDate.toISOString());
    }

    subQuery += ` GROUP BY user_id, call_status`;

    const query = `
      SELECT
        user_id,
        CONCAT(u.first_name, ' ', u.last_name) as user_name,
        call_status,
        call_logs_count,
        from_date,
        to_date
      FROM (
        ${subQuery}
      ) AS call_logs_counts_table
      LEFT JOIN
        "user" AS u ON u.id = call_logs_counts_table.user_id
    `;

    const results = await this.db.execute(query, queryParams);
    return results as CallLogPerCustomerCount[];
  }

  async getPerCustomerUniqueCount(
    rmId: string,
  ): Promise<CallLogPerCustomerCount[]> {
    const results = await this.db.execute(
      `
      SELECT
        user_id,
        customer_id,
        call_status, CAST(COUNT(*) AS INT) as call_logs_count,
        MIN(call_start_date) AS from_date,
        MAX(call_start_date) AS to_date
      FROM call_logs
      WHERE user_id = ?
      GROUP BY user_id, customer_id, call_status
    `,
      [rmId],
    );

    return results as CallLogPerCustomerCount[];
  }
}

export type { CallLogCount, CallLogPerCustomerCount };
