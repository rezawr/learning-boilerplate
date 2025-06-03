import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import {
  EntityManager,
  RequestContext,
  ValidationError,
} from '@mikro-orm/core';
import { UserDataMapper } from './user.mapper';
import { User } from '../../domain/models/user.model';
import { CustomerUserEntity } from './entities/main/customer-user.entity';
import { UserService } from 'src/users/domain/user.service';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';
import { UserEntity } from './entities/main/user.entity';
import { CustomerUserDataMapper } from './customer-user.mapper';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class CustomerUserRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(UserService)
    private readonly userService: UserService,
    @Inject(CustomerUserDataMapper)
    private readonly customerUserMapper: CustomerUserDataMapper,
    @Inject(UserDataMapper)
    private readonly userMapper: UserDataMapper,
  ) {}

  async get(rmId: string, customerId: number): Promise<User | null> {
    this.logger.info(`Getting user ${rmId} for customer ${customerId}`);
    const user = await this.userService.get(rmId);
    if (!user) {
      this.logger.info(`User ${rmId} not found`);
      return null;
    }
    this.logger.info(`User ${rmId} found`);
    this.logger.info(`Getting user ${rmId} for customer ${customerId}`);
    const userCustomer = await this.db.findOne(CustomerUserEntity, {
      user: user.principal.id,
      customerId,
    });
    if (!userCustomer) {
      this.logger.info(`User ${rmId} not found for customer ${customerId}`);
      return null;
    }

    this.logger.info(`User ${rmId} found for customer ${customerId}`);
    return this.userMapper.toDomain(userCustomer.user, [customerId]);
  }

  async getByUserId(id: string): Promise<User | null> {
    const userCustomers = await this.db.find(
      CustomerUserEntity,
      {
        user: id,
      },
      { populate: ['user'] },
    );
    if (!userCustomers || userCustomers.length === 0) return null;

    const user = userCustomers[0].user;
    const customerIds = userCustomers.map(
      userCustomer => userCustomer.customerId,
    );
    return this.userMapper.toDomain(user, customerIds);
  }

  async getByCustomerId(
    id: number,
  ): Promise<CustomerRmAssignmentRecord[] | null> {
    const customerUsers = await this.db.find(
      CustomerUserEntity,
      {
        customerId: id,
      },
      { populate: ['user'] },
    );
    if (!customerUsers) return null;
    const rmAssignmentRecord = customerUsers.map(val =>
      this.customerUserMapper.toRecord(val),
    );
    return rmAssignmentRecord;
  }

  async search(
    filters?: any,
    limit?: number,
    offset?: number,
    orderBy?: any,
  ): Promise<CustomerRmAssignmentRecord[]> {
    let customerUsers: CustomerUserEntity[];

    try {
      customerUsers = await this.db.find(CustomerUserEntity, filters ?? {}, {
        populate: ['user'],
        limit,
        offset,
        orderBy,
      });
    } catch (error) {
      if (
        error instanceof ValidationError &&
        error.message.includes(
          'Using global EntityManager instance methods for context specific actions is disallowed',
        )
      ) {
        customerUsers = await new Promise((resolve, reject) => {
          RequestContext.create(this.db, async () => {
            try {
              const result = await this.db.find(
                CustomerUserEntity,
                filters ?? {},
                { populate: ['user'], limit, offset, orderBy },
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
    const rmAssignmentRecord = customerUsers.map(val =>
      this.customerUserMapper.toRecord(val),
    );
    return rmAssignmentRecord;
  }

  async create(record: CustomerRmAssignmentRecord): Promise<User> {
    const user = await this.userService.get(record.rmId);
    if (!user) throw new Error('User not found');

    const userReference = this.db.getReference(UserEntity, user.principal.id);

    const data = this.customerUserMapper.fromRecord(record, userReference);
    this.db.create(CustomerUserEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.userMapper.toDomain(data.user, [data.customerId]);
  }

  async createMany(records: CustomerRmAssignmentRecord[]): Promise<User[]> {
    this.logger.setContext(
      `${CustomerUserRepository.name} - ${this.createMany.name}`,
    );
    const usersCustomerRmAssignmentsDTO: Record<
      string,
      CustomerRmAssignmentRecord[]
    > = records.reduce(
      (acc, record) => {
        if (!acc[record.rmId]) {
          acc[record.rmId] = [];
        }
        acc[record.rmId].push(record);
        return acc;
      },
      {} as Record<string, CustomerRmAssignmentRecord[]>,
    );

    const result: User[] = [];
    RequestContext.create(this.db, async () => {
      for (const userId in usersCustomerRmAssignmentsDTO) {
        const user = await this.userService.get(userId);
        if (!user) throw new Error('User not found');
        const userReference = this.db.getReference(
          UserEntity,
          user.principal.id,
        );

        const newRecords = usersCustomerRmAssignmentsDTO[userId];
        const data = newRecords.map(record => {
          return this.customerUserMapper.fromRecord(record, userReference);
        });

        this.logger.info(`Creating customer user for user ${userId}`);
        for (const datum of data) {
          this.db.create(CustomerUserEntity, datum);
          this.db.persist(datum);
          result.push(this.userMapper.toDomain(datum.user, [datum.customerId]));
        }
      }

      await this.db.flush();
    });

    return result;
  }

  async delete(record: CustomerRmAssignmentRecord): Promise<void> {
    const user = await this.userService.get(record.rmId);
    if (!user) throw new Error('User not found');

    const userCustomer = await this.db.findOne(CustomerUserEntity, {
      user: user.principal.id,
      customerId: record.customerId,
    });
    if (!userCustomer) throw new Error('CustomerUserEntity not found');

    await this.db.remove(userCustomer).flush();
  }

  async deleteMany(records: CustomerRmAssignmentRecord[]): Promise<void> {
    const usersCustomerRmAssignmentsDTO: Record<
      string,
      CustomerRmAssignmentRecord[]
    > = records.reduce(
      (acc, record) => {
        if (!acc[record.rmId]) {
          acc[record.rmId] = [];
        }
        acc[record.rmId].push(record);
        return acc;
      },
      {} as Record<string, CustomerRmAssignmentRecord[]>,
    );

    RequestContext.create(this.db, async () => {
      for (const userId in usersCustomerRmAssignmentsDTO) {
        const user = await this.userService.get(userId);
        if (!user) throw new Error('User not found');

        const userReference = this.db.getReference(
          UserEntity,
          user.principal.id,
        );

        const newRecords = usersCustomerRmAssignmentsDTO[userId];
        const data = newRecords.map(record => {
          return this.customerUserMapper.fromRecord(record, userReference);
        });

        for (const datum of data) {
          const userCustomer = await this.db.findOne(CustomerUserEntity, {
            user: user.principal.id,
            customerId: datum.customerId,
          });
          if (!userCustomer) throw new Error('CustomerUserEntity not found');

          await this.db.remove(userCustomer);
        }
      }
      await this.db.flush();
    });
  }

  async list(): Promise<User[]> {
    this.logger.info(`Getting list of user`);

    const customerUsers = await this.db.find(CustomerUserEntity, {}, {});
    const uniqueUsers = customerUsers.filter(
      (value, index, self) =>
        index === self.findIndex(t => t.user === value.user),
    );

    const userIds = uniqueUsers.map(x => x.user.id);
    const filters = {
      id: { $in: userIds },
    };

    const users = await this.userService.search(undefined, undefined, filters);
    return users;
  }

  async getUser(rmId: string): Promise<User | null> {
    this.logger.info(`Getting user ${rmId}`);
    const customerUser = await this.db.findOne(CustomerUserEntity, {
      user: {
        id: rmId,
      },
    });
    if (!customerUser) {
      this.logger.info(`Customer User ${rmId} not found`);
      return null;
    }

    const user = await this.userService.get(rmId);
    if (!user) {
      this.logger.info(`User ${rmId} not found`);
      return null;
    }

    return user;
  }
}
