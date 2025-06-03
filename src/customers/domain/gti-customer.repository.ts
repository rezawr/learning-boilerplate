import { OrderParams } from 'src/common/utils.repository';
import { CustomerEntity as GtiCustomerEntity } from '../adapters/database/entities/gti/customer.entity';
import {
  Customer,
  GtiCustomerPrincipal,
  PaginatedCustomers,
} from './models/customer.model';

interface IGtiCustomerRepository {
  search(
    filters?: any,
    limit?: number,
    skip?: number,
  ): Promise<GtiCustomerPrincipal[]>;

  get(id: number): Promise<Customer | null>;

  list(filters?: any, options?: any): Promise<PaginatedCustomers>;
}

type QueryOperator<T> =
  | {
      $in?: T[];
      $ne: T;
    }
  | T;

type AndCondition = {
  [key: string]: QueryOperator<string | number | boolean | Date>;
};

interface FilterOptions {
  $and?: AndCondition[];
}

interface SearchOptions {
  filters?: FilterOptions;
  orderBy?: OrderParams<GtiCustomerEntity>;
  limit: number;
  offset: number;
  fields?: (keyof GtiCustomerEntity)[];
}

export type { IGtiCustomerRepository, SearchOptions };
