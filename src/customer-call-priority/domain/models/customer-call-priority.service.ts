import { Injectable, Inject } from '@nestjs/common';
import { SearchOptions } from 'src/common/utils.repository';
import { CustomerCallPriorityRepository } from 'src/customer-call-priority/adapters/database/customer-call-priority.repository';
import { ICustomerCallPriorityRepository } from './customer-call-priority.repository';
import { CustomerCallPriorityEntity } from 'src/customer-call-priority/adapters/database/entities/main/customer-call-priority.entity';
import { PaginatedCustomerCallPriorityPrincipals } from './customer-call-priority.model';

interface ICustomerCallPriority {
  search(
    options: SearchOptions<CustomerCallPriorityEntity>,
  ): Promise<PaginatedCustomerCallPriorityPrincipals>;
}

@Injectable()
class CustomerCallPriority implements ICustomerCallPriority {
  constructor(
    @Inject(CustomerCallPriorityRepository)
    private readonly repo: ICustomerCallPriorityRepository,
  ) {}

  async search(
    options: SearchOptions<CustomerCallPriorityEntity>,
  ): Promise<PaginatedCustomerCallPriorityPrincipals> {
    options.filters = await this.mapCustomerIdToUserIdInFilters(
      options.filters,
    );
    options.orderBy = await this.mapCustomerIdToUserIdInOrderBy(
      options.orderBy,
    );
    return this.repo.search(options);
  }

  private async mapCustomerIdToUserIdInFilters(filters: any): Promise<any> {
    if (Array.isArray(filters)) {
      return Promise.all(
        filters.map(this.mapCustomerIdToUserIdInFilters.bind(this)),
      );
    } else if (typeof filters === 'object' && filters !== null) {
      const newFilters: { [key: string]: any } = {};
      for (const key of Object.keys(filters)) {
        if (key === 'customer_id') {
          newFilters['user_id'] = await this.mapCustomerIdToUserIdInFilters(
            filters[key],
          );
        } else if (key === 'call_urgency') {
          newFilters['call_urgency_category'] =
            await this.mapCustomerIdToUserIdInFilters(filters[key]);
        } else {
          newFilters[key] = await this.mapCustomerIdToUserIdInFilters(
            filters[key],
          );
        }
      }
      return newFilters;
    } else {
      return filters;
    }
  }

  private async mapCustomerIdToUserIdInOrderBy(orders: any): Promise<any> {
    if (Array.isArray(orders)) {
      return Promise.all(
        orders.map(this.mapCustomerIdToUserIdInOrderBy.bind(this)),
      );
    } else if (typeof orders === 'object' && orders !== null) {
      const newOrders: { [key: string]: any } = {};
      for (const key of Object.keys(orders)) {
        if (key === 'customer_id') {
          //  customer_id from FE API is going to be mapped into user_id in 'customer_call_priority' table, where user_id in that table is referring to Gotrade user id
          newOrders['user_id'] = await this.mapCustomerIdToUserIdInOrderBy(
            orders[key],
          );
        } else if (key === 'call_urgency') {
          newOrders['call_urgency_category'] =
            await this.mapCustomerIdToUserIdInOrderBy(orders[key]);
        } else {
          newOrders[key] = await this.mapCustomerIdToUserIdInOrderBy(
            orders[key],
          );
        }
      }
      return newOrders;
    } else {
      return orders;
    }
  }
}

export { CustomerCallPriority };
export type { ICustomerCallPriority };
