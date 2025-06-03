import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import { PaginatedCustomers } from 'src/customers/domain/models/customer.model';
import { CustomerUserRepository } from '../adapters/database/customer-user.repository';
import { CustomerRmAssignmentRecord } from './models/customer.user.model';
import { User } from './models/user.model';
import { UserService, IUserService } from './user.service';
import { CustomerRmAssignmentHistoryRecord } from './models/customer-user-history.model';
import {
  CustomerUserHistoryService,
  ICustomerUserHistoryService,
} from './customer-user-history.service';
import { Temporal } from '@js-temporal/polyfill';
import { GtiRmRepository } from '../adapters/external/thirdparty/gti-rm.repository';
import { ILeadsPriorityTeamRepository } from 'src/customers/domain/leads-priority-team.repository';
import { LeadsPriorityTeamRepository } from 'src/customers/adapters/database/redshift/leads-priority-team.repository';
import { LeadsPriorityTeamRecord } from 'src/customers/domain/models/leads-priority-team.model';
import { ILeadsRetentionTeamRepository } from 'src/customers/domain/leads-retention-team.repository';
import { LeadsRetentionTeamRepository } from 'src/customers/adapters/database/redshift/leads-retention-team.repository';
import { LeadsRetentionTeamRecord } from 'src/customers/domain/models/leads-retention-team.model';

interface ICustomerUserService {
  getCustomersByUser(
    rmId: string,
    options: any,
    isGtiCustomer: boolean,
  ): Promise<PaginatedCustomers>;
  // Should be deprecated
  getCustomersByUserOld(
    rmId: string,
    options: any,
  ): Promise<PaginatedCustomers>;
  getUserCustomers(rmId: string): Promise<User | null>;
  createCustomerUser(record: CustomerRmAssignmentRecord): Promise<User>;
  deleteCustomerUser(record: CustomerRmAssignmentRecord): Promise<void>;
  assignRmsToCustomers(records: CustomerRmAssignmentRecord[]): Promise<boolean>;
  updateCustomerUserDataFromRedshift(): Promise<boolean>;

  getUserIds(filters?: any): Promise<string[]>;
  getRmsAssignedToCustomer(
    customerId: number,
  ): Promise<CustomerRmAssignmentRecord[] | null>;
  getMultipleUserCustomerIds(rmIds: string[]): Promise<number[]>;
  validateCustomerUnderRMs(
    rmIds: string[],
    customerIds: number[],
  ): Promise<boolean>;
}

@Injectable()
class CustomerUserService implements ICustomerUserService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerUserRepository)
    private readonly customerUserRepository: CustomerUserRepository,
    @Inject(forwardRef(() => CustomerService))
    private readonly customerService: ICustomerService,
    @Inject(UserService)
    private readonly userService: IUserService,
    @Inject(CustomerUserHistoryService)
    private readonly customerUserHistoryService: ICustomerUserHistoryService,
    @Inject(GtiRmRepository)
    private readonly gtiRmRepo: GtiRmRepository,
    @Inject(LeadsPriorityTeamRepository)
    private readonly leadsPriorityTeamRepository: ILeadsPriorityTeamRepository,
    @Inject(LeadsRetentionTeamRepository)
    private readonly leadsRetentionTeamRepository: ILeadsRetentionTeamRepository,
  ) {}

  async getCustomersByUser(
    rmId: string,
    db: 'main' | 'gti',
    options: any,
  ): Promise<PaginatedCustomers> {
    if (Object.keys(options.filters.id).length == 0) {
      const userCustomers = await this.getUserCustomers(rmId);
      if (!userCustomers) {
        return {
          pageNumber: 1,
          pageSize: 0,
          totalPages: 0,
          totalRecords: 0,
          customers: [],
        };
      }
      const customerIds = userCustomers.customerIds;
      options.filters.id = {
        id: {
          $in: customerIds,
        },
      };
    }

    return await this.customerService.getListCustomersFilteredFrom(options, db);
  }

  // Should be deprecated
  async getCustomersByUserOld(
    rmId: string,
    options: any,
  ): Promise<PaginatedCustomers> {
    const userCustomers = await this.getUserCustomers(rmId);
    if (!userCustomers) {
      return {
        pageNumber: 1,
        pageSize: 0,
        totalPages: 0,
        totalRecords: 0,
        customers: [],
      };
    }
    const customerIds = userCustomers.customerIds;
    options.filters.id = {
      $in: customerIds,
      ...options.filters.id,
    };

    return this.customerService.list(options);
  }

  async getUserCustomers(rmId: string): Promise<User | null> {
    this.logger.info(`Getting list of Customers under User ${rmId}`);
    return await this.customerUserRepository.getByUserId(rmId);
  }

  async getAllUserCustomersByRmIds(
    rmIds: string[],
  ): Promise<CustomerRmAssignmentRecord[]> {
    this.logger.info(
      `Getting list of Customers for following User ids: ${rmIds}`,
    );
    const filter = { user: { $in: rmIds } };
    return await this.customerUserRepository.search(filter);
  }

  async getMultipleUserCustomerIds(rmIds: string[]): Promise<number[]> {
    this.logger.info(
      `Getting list of Customers under User ${rmIds.join(', ')}`,
    );
    const filters = { user: { $in: rmIds } };
    const data = await this.customerUserRepository.search(filters);
    return data.map(val => val.customerId);
  }

  async getUserIds(filters?: any): Promise<string[]> {
    const user = await this.userService.search(undefined, undefined, filters);
    return user.map(val => val.principal.id);
  }

  async getRmsAssignedToCustomer(
    customerId: number,
  ): Promise<CustomerRmAssignmentRecord[] | null> {
    return await this.customerUserRepository.getByCustomerId(customerId);
  }

  async createCustomerUser(record: CustomerRmAssignmentRecord): Promise<User> {
    this.logger.info(`Creating Customer User ${JSON.stringify(record)}`);
    return await this.customerUserRepository.create(record);
  }

  async firstOrCreateCustomerUser(
    record: CustomerRmAssignmentRecord,
  ): Promise<User> {
    this.logger.info(`First or Create Customer User ${JSON.stringify(record)}`);
    const user = await this.customerUserRepository.get(
      record.rmId,
      record.customerId,
    );
    if (user) {
      this.logger.info(
        `Customer User already exists ${JSON.stringify(record)}`,
      );
      return user;
    }

    this.logger.info(`Creating Customer User ${JSON.stringify(record)}`);
    return await this.createCustomerUser(record);
  }

  async createManyCustomerUsers(
    records: CustomerRmAssignmentRecord[],
  ): Promise<User[]> {
    this.logger.setContext(
      `${CustomerUserService.name} - ${this.createManyCustomerUsers.name}`,
    );
    this.logger.info(`Creating Many Customer Users`);

    const usersCustomersDTO: Record<string, number[]> = records.reduce(
      (acc, record) => {
        if (!acc[record.rmId]) {
          acc[record.rmId] = [];
        }
        acc[record.rmId].push(record.customerId);
        return acc;
      },
      {} as Record<string, number[]>,
    );

    const newRecords = [];
    for (const rmId in usersCustomersDTO) {
      this.logger.info(`Creating Customer Users pair for User ${rmId}`);
      const filters = {
        user_id: rmId,
        customer_id: { $in: usersCustomersDTO[rmId] },
      };
      const customerRmAssignmentRecords =
        await this.customerUserRepository.search(filters);
      const existingCustomerIds = customerRmAssignmentRecords.map(
        customerRmAssignmentRecord => customerRmAssignmentRecord.customerId,
      );

      const filteredRecords = records.filter(record => {
        return (
          record.rmId === rmId &&
          !existingCustomerIds.includes(record.customerId)
        );
      });

      newRecords.push(...filteredRecords);
    }

    const count = newRecords.length;
    this.logger.info(`Creating ${count} Customer Users`);

    return await this.customerUserRepository.createMany(newRecords);
  }

  async deleteCustomerUser(record: CustomerRmAssignmentRecord): Promise<void> {
    this.logger.info(`Deleting Customer User ${JSON.stringify(record)}`);
    return await this.customerUserRepository.delete(record);
  }

  async deleteManyCustomerUser(
    records: CustomerRmAssignmentRecord[],
  ): Promise<void> {
    this.logger.info(`Deleting Many Customer User`);
    return await this.customerUserRepository.deleteMany(records);
  }

  async assignRmsToCustomers(
    records: CustomerRmAssignmentRecord[],
  ): Promise<boolean> {
    this.logger.setContext(
      `${CustomerUserService.name} - ${this.assignRmsToCustomers.name}`,
    );
    this.logger.info('Start assignment RMs to customers');

    const now = new Date();
    const rmIdsCustomerIdsDto: Record<string, number[]> = records.reduce(
      (acc, record) => {
        if (!acc[record.rmId]) {
          acc[record.rmId] = [];
        }
        acc[record.rmId].push(record.customerId);
        return acc;
      },
      {} as Record<string, number[]>,
    );
    const uniqueRmIds = Object.keys(rmIdsCustomerIdsDto);
    const newCustomerIds = Array.from(
      new Set(records.map(item => item.customerId)),
    );

    // Optimize later
    try {
      this.logger.info('Validate RM Ids');
      await this.userService.validateUserIds(uniqueRmIds);
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `${error.message}. Stop assignment RMs to customers`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    try {
      this.logger.info(
        'Create Main Customer entities if it they do not exist yet in Main DB',
      );
      await this.customerService.createManyMainCustomers(newCustomerIds);
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `Stop assignment RMs to customers. Unable to create Main Customer entities. Details: ${error.message}.`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    try {
      this.logger.info(
        'Create new RM Client Assignment relationship in Main DB. Existing ones remain unchanged',
      );
      await this.createManyCustomerUsers(records);
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `Stop assignment RMs to customers. Unable to create new RM Client Assignment relationship. Details: ${error.message}`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    try {
      this.logger.info(
        'Create new assigned RM Customer History with isAssigned = true. Existing ones remain unchanged',
      );
      const rmAssignmentHistoryRecords = records.map(record => {
        return new CustomerRmAssignmentHistoryRecord(
          record.rmId,
          record.customerId,
          Temporal.Instant.fromEpochMilliseconds(now.valueOf()),
          true,
          record.rmName,
        );
      });

      await this.customerUserHistoryService.createManyCustomerUserHistories(
        rmAssignmentHistoryRecords,
      );
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `Stop assignment RMs to customers. Unable to create new assigned RM Customer History. Details: ${error.message}`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    try {
      this.logger.info('Cache RM Users in GTI');
      await this.gtiRmRepo.updateUsersRm(records);
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `Stop assignment RMs to customers. Unable to cache RM Users in GTI. Details: ${error.message}`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    try {
      this.logger.info(
        'Removing unassigned RM Customers and create unassigned RM Customer History with isAssigned = false',
      );

      this.logger.info('Get old RM Customer Assignment');
      const allAssignedRmIds = await this.getRmIds();
      const oldRmCustomerRecords = await this.getAllUserCustomersByRmIds(
        allAssignedRmIds,
      );

      this.logger.info(
        'Data transformation for unassigned RM Customers removal and unassigned RM Customer History creation',
      );
      const oldRmCustomerIdsDto = oldRmCustomerRecords.reduce(
        (acc, oldRmCustomerRecord) => {
          const rmId = oldRmCustomerRecord.rmId;
          if (!acc[rmId]) {
            acc[rmId] = [];
          }

          if (!(rmId in rmIdsCustomerIdsDto)) {
            // For the scenario where RM is totally not handling any customers
            acc[rmId].push(oldRmCustomerRecord);
          } else if (
            !rmIdsCustomerIdsDto[rmId].includes(oldRmCustomerRecord.customerId)
          ) {
            acc[rmId].push(oldRmCustomerRecord);
          }
          return acc;
        },
        {} as Record<string, CustomerRmAssignmentRecord[]>,
      );
      const removedRmAssignmentRecords = Object.values(
        oldRmCustomerIdsDto,
      ).reduce((acc, oldRmCustomerRecords) => {
        return [
          ...acc,
          ...oldRmCustomerRecords.map(oldRmCustomerRecord => {
            return new CustomerRmAssignmentRecord(
              oldRmCustomerRecord.rmId,
              oldRmCustomerRecord.customerId,
              oldRmCustomerRecord.rmName,
            );
          }),
        ];
      }, [] as CustomerRmAssignmentRecord[]);
      const unassignedRmAssignmentHistoryRecords =
        removedRmAssignmentRecords.map(record => {
          return new CustomerRmAssignmentHistoryRecord(
            record.rmId,
            record.customerId,
            Temporal.Instant.fromEpochMilliseconds(now.valueOf()),
            false,
            record.rmName,
          );
        });

      this.logger.info('Removing unassigned RM Customers');
      await this.deleteManyCustomerUser(removedRmAssignmentRecords);

      this.logger.info(
        'Create unassigned RM Customer History with isAssigned = false',
      );
      for (const rmAssignmentHistoryRecord of unassignedRmAssignmentHistoryRecords) {
        await this.customerUserHistoryService.createCustomerUserHistory(
          rmAssignmentHistoryRecord,
        );
      }

      const unassignedCustomerIds = removedRmAssignmentRecords.map(
        record => record.customerId,
      );
      if (unassignedCustomerIds.length !== 0) {
        this.logger.info('Removing unassigned RM Users in GTI cache');
        await this.gtiRmRepo.removeUsersRm(unassignedCustomerIds);
      } else {
        this.logger.info('No removing of unassigned RM Users in GTI cache');
      }
    } catch (error) {
      if (error instanceof Error) {
        const errorMessage = `Stop assignment RMs to customers. Unable to remove unassigned RM Customers and create unassigned RM Customer History. Details: ${error.message}`;
        this.logger.error(errorMessage);
        throw new Error(errorMessage);
      }
      this.logger.error(error);
      throw error;
    }

    return true;
  }

  async validateCustomerUnderRMs(
    rmIds: string[],
    customerIds: number[],
  ): Promise<boolean> {
    const filters = {
      user: { $in: rmIds },
      customerId: { $in: customerIds },
    };
    const customerUsers = await this.customerUserRepository.search(filters);
    return customerUsers.length > 0;
  }

  async getRmIds(): Promise<string[]> {
    const customerUsers = await this.customerUserRepository.search();
    return Array.from(
      new Set(customerUsers.map(customerUser => customerUser.rmId)),
    );
  }

  async updateCustomerUserDataFromRedshift(): Promise<boolean> {
    let customerRmAssignmentRecords: CustomerRmAssignmentRecord[] = [];

    this.logger.info(
      'Create Priority Team CustomerRmAssignmentRecord from Leads Priority Team data from Redshift',
    );
    const priorityCustomerRecords =
      await this.leadsPriorityTeamRepository.list();
    const priorityCustomerRmAssignmentRecords =
      await this.createCustomerRmAssignmentRecords(priorityCustomerRecords);

    customerRmAssignmentRecords = customerRmAssignmentRecords.concat(
      priorityCustomerRmAssignmentRecords,
    );

    const retentionCustomerRecords =
      await this.leadsRetentionTeamRepository.list();
    const retentionCustomerRmAssignmentRecords =
      await this.createCustomerRmAssignmentRecords(retentionCustomerRecords);

    this.logger.info(
      'Concat priority team into customerRmAssignmentRecords variable',
    );
    customerRmAssignmentRecords = customerRmAssignmentRecords.concat(
      retentionCustomerRmAssignmentRecords,
    );

    this.logger.info('Assign RMs to Customers');
    const res = await this.assignRmsToCustomers(customerRmAssignmentRecords);

    this.logger.info('Completed updating Customer User data from Redshift');
    return res;
  }

  private async createCustomerRmAssignmentRecords(
    records: LeadsPriorityTeamRecord[] | LeadsRetentionTeamRecord[],
  ): Promise<CustomerRmAssignmentRecord[]> {
    this.logger.info(
      'Transform CustomerRmAssignmentRecord from Redshift data to CustomerRmAssignmentRecord model',
    );
    const recordPromises = records.map(async record => {
      const rm = await this.userService.search(undefined, undefined, {
        name: record.assigned_rm_name,
      });
      const rmId = rm[0]?.principal?.id;

      return new CustomerRmAssignmentRecord(
        rmId,
        +record.user_id,
        record.assigned_rm_name,
        new Date(),
      );
    });

    const data = Promise.all(recordPromises);
    this.logger.info(
      'Completed transforming CustomerRmAssignmentRecord from Redshift data to CustomerRmAssignmentRecord model',
    );
    return data;
  }
}

export { CustomerUserService, ICustomerUserService };
