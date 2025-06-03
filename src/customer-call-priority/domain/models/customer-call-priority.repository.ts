// import { SearchOptions } from 'src/common/utils.repository';
import { CustomerCallPriorityEntity } from 'src/customer-call-priority/adapters/database/entities/main/customer-call-priority.entity';
import { PaginatedCustomerCallPriorityPrincipals } from './customer-call-priority.model';
import { OrderParams } from 'src/common/utils.repository';

type QueryOperator<T> =
  | {
      $in?: T[];
    }
  | T;

type NestedFilter<T> = {
  [K in keyof T]?: T[K] extends object
    ? NestedFilter<T[K]>
    : QueryOperator<T[K]>;
};

interface FilterOptions {
  [key: string]: NestedFilter<
    string | number | boolean | Date | number[] | object
  >;
}

interface SearchOptions<T extends keyof CustomerCallPriorityEntity> {
  filters?: FilterOptions;
  orderBy?: OrderParams<CustomerCallPriorityEntity>;
  limit?: number;
  offset?: number;
  fields?: T[];
}

interface ICustomerCallPriorityRepository {
  search<T extends keyof CustomerCallPriorityEntity>(
    options: SearchOptions<T>,
  ): Promise<PaginatedCustomerCallPriorityPrincipals>;
}

export type { ICustomerCallPriorityRepository, SearchOptions };
