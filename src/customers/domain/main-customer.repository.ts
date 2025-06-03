import {
  MainCustomerPrincipal,
  MainCustomerRecord,
} from './models/customer.model';
import { PaginatedModel } from 'src/common/utils.model';

interface IMainCustomerRepository {
  search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedModel<MainCustomerPrincipal>>;

  get(id: number): Promise<MainCustomerPrincipal | null>;

  create(principal: MainCustomerPrincipal): Promise<MainCustomerPrincipal>;

  createMany(
    principals: MainCustomerPrincipal[],
  ): Promise<MainCustomerPrincipal[]>;

  update(
    id: number,
    record: MainCustomerRecord,
  ): Promise<MainCustomerPrincipal>;

  delete(id: number): Promise<void>;
}

export type { IMainCustomerRepository };
