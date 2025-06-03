import { Injectable, Inject } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  CustomerRmAssignmentHistoryRecord,
  PaginatedCustomerRmAssignmentHistoryRecord,
} from './models/customer-user-history.model';
import { CustomerUserHistoryRepository } from '../adapters/database/customer-user-history.repository';

interface ICustomerUserHistoryService {
  getHistory(
    options?: any,
  ): Promise<PaginatedCustomerRmAssignmentHistoryRecord>;
  createCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
    options?: any,
  ): Promise<CustomerRmAssignmentHistoryRecord>;
  deleteCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<void>;
  firstOrCreateCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<void>;
  createManyCustomerUserHistories(
    records: CustomerRmAssignmentHistoryRecord[],
  ): Promise<void>;
}

@Injectable()
class CustomerUserHistoryService implements ICustomerUserHistoryService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerUserHistoryRepository)
    private readonly repo: CustomerUserHistoryRepository,
  ) {}

  async getHistory(
    options?: any,
  ): Promise<PaginatedCustomerRmAssignmentHistoryRecord> {
    const data = await this.repo.search(options);
    return data;
  }

  async firstOrCreateCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<void> {
    const customerUserHistory = await this.repo.get(
      record.rmId,
      record.customerId,
      record.assignmentModifiedAt,
    );
    if (customerUserHistory) {
      this.logger.info(
        `Customer User History already exists ${JSON.stringify(record)}`,
      );
    } else {
      await this.createCustomerUserHistory(record);
    }
  }

  async createCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<CustomerRmAssignmentHistoryRecord> {
    this.logger.info(
      `Creating Customer User History ${JSON.stringify(record)}`,
    );
    return await this.repo.create(record);
  }

  async createManyCustomerUserHistories(
    records: CustomerRmAssignmentHistoryRecord[],
  ): Promise<void> {
    this.logger.setContext(
      `${CustomerUserHistoryService.name} - ${this.createCustomerUserHistory.name}`,
    );
    this.logger.info('Creating Many Customer User Histories');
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
      const options = {
        filters: {
          user: rmId,
          customer_id: { $in: usersCustomersDTO[rmId] },
          is_assigned: true,
        },
      };
      const customerUserHistories = await this.repo.search(options);

      const existingCustomerIds = customerUserHistories.data.map(
        customerUserHistory => customerUserHistory.customerId,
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
    this.logger.info(`Creating ${count} new customer user histories`);

    await this.repo.createMany(newRecords);
  }

  async deleteCustomerUserHistory(
    record: CustomerRmAssignmentHistoryRecord,
  ): Promise<void> {
    this.logger.info(
      `Deleting Customer User History ${JSON.stringify(record)}`,
    );
    return await this.repo.delete(record);
  }
}

export { CustomerUserHistoryService, ICustomerUserHistoryService };
