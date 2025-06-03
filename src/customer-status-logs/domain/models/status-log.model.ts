import { Temporal } from '@js-temporal/polyfill';
import { MainCustomerPrincipal } from 'src/customers/domain/models/customer.model';

interface PaginatedStatusLogPrincipals {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: StatusLogPrincipal[];
}

class StatusLog {
  constructor(
    readonly principal: StatusLogPrincipal,
    readonly mainCustomerPrincipal: MainCustomerPrincipal,
  ) {}
}

class StatusLogPrincipal {
  constructor(
    readonly id: number,
    readonly record: StatusLogRecord,
  ) {}
}

class StatusLogRecord {
  constructor(
    readonly userId: string,
    readonly customerId: number,
    readonly status: string,
    readonly createdAt: Temporal.Instant,
  ) {}
}

export {
  StatusLog,
  StatusLogPrincipal,
  StatusLogRecord,
  PaginatedStatusLogPrincipals,
};
