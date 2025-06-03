import {
  EntityManager,
  LoadStrategy,
  RequestContext,
  ValidationError,
} from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Injectable, Inject } from '@nestjs/common';
import { contexts } from 'src/constants';
import { CustomerEntity as MainCustomerEntity } from '../entities/main/customer.entity';
import {
  MainCustomerPrincipal,
  MainCustomerRecord,
} from 'src/customers/domain/models/customer.model';
import { MainCustomerDataMapper } from './customer.mapper';
import { IMainCustomerRepository } from 'src/customers/domain/main-customer.repository';
import { PaginatedModel } from 'src/common/utils.model';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class MainCustomerRepository implements IMainCustomerRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(MainCustomerDataMapper)
    private readonly mapper: MainCustomerDataMapper,
  ) {}

  async create(
    principal: MainCustomerPrincipal,
  ): Promise<MainCustomerPrincipal> {
    const data = this.mapper.fromPrincipal(principal);
    this.db.create(MainCustomerEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.mapper.toPrincipal(data);
  }

  async createMany(
    principals: MainCustomerPrincipal[],
  ): Promise<MainCustomerPrincipal[]> {
    this.logger.setContext(
      `${MainCustomerRepository.name} - ${this.createMany.name}`,
    );

    const data = principals.map(p => this.mapper.fromPrincipal(p));
    const count = data.length;

    this.logger.info(`Creating ${count} customers`);
    RequestContext.create(this.db, async () => {
      for (const datum of data) {
        this.db.create(MainCustomerEntity, datum);
        this.db.persist(datum);
      }

      await this.db.flush();
    });

    return data.map(d => this.mapper.toPrincipal(d));
  }

  async delete(id: number): Promise<void> {
    const customer = this.db.getReference(MainCustomerEntity, id);
    await this.db.remove(customer).flush();
  }

  async get(id: number): Promise<MainCustomerPrincipal | null> {
    const customer = await this.db.findOne(MainCustomerEntity, id, {});
    if (!customer) return null;
    return this.mapper.toPrincipal(customer);
  }

  async search(
    limit: number,
    offset: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedModel<MainCustomerPrincipal>> {
    this.logger.setContext(
      `${MainCustomerRepository.name} - ${this.search.name}`,
    );

    this.logger.info('Searching customers');
    let data: MainCustomerEntity[];
    let totalRecords: number;

    try {
      [data, totalRecords] = await this.db.findAndCount(
        MainCustomerEntity,
        filters,
        {
          orderBy,
          limit,
          offset,
          cache: true,
          strategy: LoadStrategy.JOINED,
        },
      );
    } catch (error) {
      if (
        error instanceof ValidationError &&
        error.message.includes(
          'Using global EntityManager instance methods for context specific actions is disallowed',
        )
      ) {
        [data, totalRecords] = await new Promise((resolve, reject) => {
          RequestContext.create(this.db, async () => {
            try {
              const result = await this.db.findAndCount(
                MainCustomerEntity,
                filters,
                {
                  orderBy,
                  limit,
                  offset,
                  cache: true,
                  strategy: LoadStrategy.JOINED,
                },
              );
              resolve(result);
            } catch (fallbackError) {
              reject(fallbackError);
            }
          });
        });
      } else {
        throw error;
      }
    }

    this.logger.info('Calculating pagination for data length ' + totalRecords);

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecords / limit);
    this.logger.info('Mapping customers to principal');

    const res = data.map(x => this.mapper.toPrincipal(x));
    this.logger.info('Returning paginated model');

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: res,
    };
  }

  async update(
    id: number,
    record: MainCustomerRecord,
  ): Promise<MainCustomerPrincipal> {
    const v2 = this.mapper.fromRecord(record);
    const v1 = this.db.getReference(MainCustomerEntity, id);

    v2.id = v1.id;
    Object.assign(v1, v2);
    await this.db.flush();
    return this.mapper.toPrincipal(v1);
  }
}
