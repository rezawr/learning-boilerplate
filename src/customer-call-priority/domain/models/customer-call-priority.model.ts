import { Temporal } from '@js-temporal/polyfill';

interface PaginatedCustomerCallPriorityPrincipals {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: CustomerCallPriorityPrincipal[];
}

class CustomerCallPriorityPrincipal {
  constructor(
    readonly id: number,
    readonly record: CustomerCallPriorityRecord,
  ) {}
}

class CustomerCallPriorityRecord {
  constructor(
    readonly customerId: number,
    readonly createdAt: Temporal.Instant,
    readonly updatedAt?: Temporal.Instant,
    readonly deletedAt?: Temporal.Instant,
    readonly userName?: string,
    readonly phoneNumber?: string,
    readonly rmId?: string,
    readonly dateId?: string,
    readonly s3Path?: string,
    readonly score?: number,
    readonly callCategory?: string,
    readonly callUrgency?: string,
    readonly callUrgencyCategory?: string,
    readonly remarks?: string,
  ) {}
}

enum WHATSAPP_TEMPLATE_FILTERED_COLUMN {
  USER_ID = 'user_id',
  CUSTOMER_ID = 'customer_id', // customer_id is equivalent to user_id in 'customer_call_priority' table
  USER_NAME = 'user_name',
  CALL_URGENCY = 'call_urgency',
}

export {
  CustomerCallPriorityPrincipal,
  CustomerCallPriorityRecord,
  PaginatedCustomerCallPriorityPrincipals,
  WHATSAPP_TEMPLATE_FILTERED_COLUMN,
};
