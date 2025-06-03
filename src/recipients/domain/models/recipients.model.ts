import { Temporal } from '@js-temporal/polyfill';

class RecipientsPrincipal {
  constructor(
    readonly id: string,
    readonly record: RecipientsRecord,
  ) {}
}

interface PaginatedRecipientsPrincipal {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: RecipientsPrincipal[];
}

class RecipientsRecord {
  constructor(
    readonly groupName: string,
    readonly createdAt: Temporal.Instant,
    readonly recipients: CustomerRecipients[],
  ) {}
}

class CustomerRecipients {
  constructor(
    public customerId: number,
    public name?: string,
    public phoneNumber?: string,
    public callUrgencyCategory?: string,
    public status?: string, // This attribute is just for uploaded file
  ) {}
}

enum RECIPIENT_FILTERED_COLUMN {
  GROUP_NAME = 'group_name',
  CREATED_AT = 'created_at',
}

export {
  RECIPIENT_FILTERED_COLUMN,
  RecipientsPrincipal,
  RecipientsRecord,
  CustomerRecipients,
  PaginatedRecipientsPrincipal,
};
