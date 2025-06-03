import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import {
  EntityManager,
  RequestContext,
  ValidationError,
} from '@mikro-orm/core';
import { UserService } from 'src/users/domain/user.service';
import { UserEntity } from './entities/main/user.entity';
import { CustomerUserHistoryEntity } from './entities/main/customer-user-history.entity';
import {
  CustomerRmAssignmentHistoryRecord,
  PaginatedCustomerRmAssignmentHistoryRecord,
} from 'src/users/domain/models/customer-user-history.model';
import { CustomerUserHistoryDataMapper } from './customer-user-history.mapper';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class CustomerUserHistoryRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(UserService)
    private readonly userService: UserService,
    @Inject(CustomerUserHistoryDataMapper)
    private readonly customerUserHistoryMapper: CustomerUserHistoryDataMapper,
  ) {}

  async get(
    rmId: string,
    customerId: number,
    assignmentModifiedAt: Temporal.Instant,
  ): Promise<CustomerRmAssignmentHistoryRecord | null> {
    const user = await this.userService.get(rmId);
    if (!user) return null;

    let userCustomerHistory: CustomerUserHistoryEntity | null;

    try {
      userCustomerHistory = await this.db.findOne(CustomerUserHistoryEntity, {
        user: user.principal.id,
        customer_id: customerId,
        assignment_modified_at: new Date(
          assignmentModifiedAt.epochMilliseconds,
        ),
      });
    } catch (error) {
      if (
        error instanceof ValidationError &&
        error.message.includes(
          'Using global EntityManager instance methods for context specific actions is disallowed',
        )
      ) {
        userCustomerHistory = await new Promise((resolve, reject) => {
          RequestContext.create(this.db, async () => {
            try {
              const result = await this.db.findOne(CustomerUserHistoryEntity, {
                user: user.principal.id,
                customer_id: customerId,
                assignment_modified_at: new Date(
                  assignmentModifiedAt.epochMilliseconds,
                ),
              });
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
    if (!userCustomerHistory) return null;

    return this.customerUserHistoryMapper.toRecord(userCustomerHistory);
  }

  async search(
    options?: any,
  ): Promise<PaginatedCustomerRmAssignmentHistoryRecord> {
    const { filters = {}, orderBy, limit, offset } = options;

    let data: CustomerUserHistoryEntity[];
    let totalRecords: number;

    try {
      [data, totalRecords] = await this.db.findAndCount(
        CustomerUserHistoryEntity,
        filters,
        {
          orderBy,
          limit,
          offset,
          populate: ['user'],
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
                CustomerUserHistoryEntity,
                filters,
                {
                  orderBy,
                  limit,
                  offset,
                  populate: ['user'],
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

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecords / limit);
    const records = data.map(val =>
      this.customerUserHistoryMapper.toRecord(val),
    );

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: records,
    };
  }

  async create(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<CustomerRmAssignmentHistoryRecord> {
    const user = await this.userService.get(record.rmId);
    if (!user) throw new Error('User not found');

    RequestContext.create(this.db, async () => {
      const userReference = this.db.getReference(UserEntity, user.principal.id);

      const data = this.customerUserHistoryMapper.fromRecord(
        record,
        userReference,
      );
      this.db.create(CustomerUserHistoryEntity, data);
      this.db.persist(data);
      await this.db.flush();
    });

    return record;
  }

  async createMany(
    records: CustomerRmAssignmentHistoryRecord[],
  ): Promise<CustomerRmAssignmentHistoryRecord[]> {
    const usersCustomerRmAssignmentHistoriesDTO: Record<
      string,
      CustomerRmAssignmentHistoryRecord[]
    > = records.reduce(
      (acc, record) => {
        if (!acc[record.rmId]) {
          acc[record.rmId] = [];
        }
        acc[record.rmId].push(record);
        return acc;
      },
      {} as Record<string, CustomerRmAssignmentHistoryRecord[]>,
    );

    let result: CustomerRmAssignmentHistoryRecord[] = [];

    RequestContext.create(this.db, async () => {
      for (const userId in usersCustomerRmAssignmentHistoriesDTO) {
        const user = await this.userService.get(userId);
        if (!user) throw new Error('User not found');

        const userReference = this.db.getReference(
          UserEntity,
          user.principal.id,
        );

        const newRecords = usersCustomerRmAssignmentHistoriesDTO[userId];
        const data = newRecords.map(record => {
          return this.customerUserHistoryMapper.fromRecord(
            record,
            userReference,
          );
        });

        for (const datum of data) {
          this.db.create(CustomerUserHistoryEntity, datum);
          this.db.persist(datum);
        }
        result = [...result, ...newRecords];
      }

      await this.db.flush();
    });
    return result;
  }

  async delete(record: CustomerRmAssignmentHistoryRecord): Promise<void> {
    const user = await this.userService.get(record.rmId);
    if (!user) throw new Error('User not found');

    const userCustomer = await this.db.findOne(CustomerUserHistoryEntity, {
      user: user.principal.id,
      customer_id: record.customerId,
    });
    if (!userCustomer) throw new Error('CustomerUserHistoryEntity not found');

    await this.db.remove(userCustomer).flush();
  }
}
