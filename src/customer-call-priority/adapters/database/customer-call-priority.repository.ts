import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/core';
import { contexts } from 'src/constants';
import {
  ICustomerCallPriorityRepository,
  SearchOptions,
} from 'src/customer-call-priority/domain/models/customer-call-priority.repository';
import { CustomerCallPriorityEntity } from './entities/main/customer-call-priority.entity';
import { CustomerCallPriorityMapper } from './customer-call-priority.mapper';
import { PaginatedCustomerCallPriorityPrincipals } from 'src/customer-call-priority/domain/models/customer-call-priority.model';

@Injectable()
export class CustomerCallPriorityRepository
  implements ICustomerCallPriorityRepository
{
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(CustomerCallPriorityMapper)
    private readonly mapper: CustomerCallPriorityMapper,
  ) {}

  async search<T extends keyof CustomerCallPriorityEntity>(
    options: SearchOptions<T>,
  ): Promise<PaginatedCustomerCallPriorityPrincipals> {
    const { filters = {}, orderBy, limit, offset, fields } = options;

    const [data, totalRecords] = await this.db.findAndCount(
      CustomerCallPriorityEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
      },
    );

    const pageNumber = offset && limit ? offset / limit + 1 : 1;
    const pageSize = data.length;
    const totalPages = limit ? Math.ceil(totalRecords / limit) : 0;
    const principals = data.map(d => this.mapper.toPrincipal(d));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: principals,
    };
  }
}
