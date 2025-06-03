import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../../constants';
import { EntityManager, LoadStrategy } from '@mikro-orm/core';
import { GtiCustomerDataMapper } from './customer.mapper';
import {
  IGtiCustomerRepository,
  SearchOptions,
} from '../../../domain/gti-customer.repository';
import {
  Customer,
  GtiCustomerPrincipal,
  PaginatedCustomers,
} from '../../../domain/models/customer.model';
import { CustomerEntity as GtiCustomerEntity } from '../entities/gti/customer.entity';

@Injectable()
export class GtiCustomerRepository implements IGtiCustomerRepository {
  constructor(
    @InjectEntityManager(contexts.GTI)
    private readonly db: EntityManager,
    @Inject(GtiCustomerDataMapper)
    private readonly mapper: GtiCustomerDataMapper,
  ) {}

  async get(id: number): Promise<Customer | null> {
    const customer = await this.db.findOne(GtiCustomerEntity, id, {
      populate: ['kyc', 'labels'],
    });
    if (!customer) return null;
    return this.mapper.toDomain(customer);
  }

  async search(
    filters?: any,
    limit?: number,
    skip?: number,
  ): Promise<GtiCustomerPrincipal[]> {
    const r = await this.db.find(GtiCustomerEntity, filters ?? {}, {
      limit,
      offset: skip,
    });
    return r.map(x => this.mapper.toPrincipal(x));
  }

  async list(options: SearchOptions): Promise<PaginatedCustomers> {
    const { filters = {}, orderBy, limit, offset, fields } = options;

    const [data, totalRecords] = await this.db.findAndCount(
      GtiCustomerEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
        populate: ['kyc', 'labels'],
        cache: true,
        strategy: LoadStrategy.JOINED,
      },
    );

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecords / limit);

    const customerDomains = data.map(x => this.mapper.toDomain(x));
    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      customers: customerDomains,
    };
  }
}
