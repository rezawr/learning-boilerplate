import { Temporal } from '@js-temporal/polyfill';

class CustomerRmAssignmentHistoryRecord {
  constructor(
    public rmId: string,
    public customerId: number,
    public assignmentModifiedAt: Temporal.Instant,
    public isAssignedAt: boolean,
    public rmName?: string,
  ) {}
}

class PaginatedCustomerRmAssignmentHistoryRecord {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: CustomerRmAssignmentHistoryRecord[];
}

export {
  CustomerRmAssignmentHistoryRecord,
  PaginatedCustomerRmAssignmentHistoryRecord,
};
