import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { contexts } from 'src/constants';
import { StatusLogDataMapper } from './status-log.mapper';
import {
  PaginatedStatusLogPrincipals,
  StatusLogPrincipal,
  StatusLogRecord,
} from 'src/customer-status-logs/domain/models/status-log.model';
import { CustomerStatusLogEntity } from './entities/main/status-log.entity';
import { IStatusLogRepository } from 'src/customer-status-logs/domain/models/status-log.repository';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';
import { SearchOptions } from 'src/common/utils.repository';

@Injectable()
export class StatusLogRepository implements IStatusLogRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(StatusLogDataMapper)
    private readonly mapper: StatusLogDataMapper,
  ) {}

  async get(id: number): Promise<StatusLogPrincipal | null> {
    const customer = await this.db.findOne(CustomerStatusLogEntity, id);
    if (!customer) return null;
    return this.mapper.toPrincipal(customer);
  }

  async search(
    options: SearchOptions<CustomerStatusLogEntity>,
  ): Promise<PaginatedStatusLogPrincipals> {
    const { filters = {}, orderBy, limit, offset, fields } = options;

    const [data, totalRecords] = await this.db.findAndCount(
      CustomerStatusLogEntity,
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

  async create(record: StatusLogRecord): Promise<StatusLogPrincipal> {
    const customerReference = this.db.getReference(
      MainCustomerEntity,
      record.customerId,
    );

    const data = this.mapper.fromRecord(customerReference, record);

    this.db.create(CustomerStatusLogEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toPrincipal(data);
  }
}
