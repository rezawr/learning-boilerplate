import { Temporal } from '@js-temporal/polyfill';

class RecipientsRes {
  readonly id!: string;
  readonly group_name!: string;
  readonly total_recipients!: number;
  readonly created_at!: string;
  readonly recipients!: CustomerRecipientListRes[];
}

class CustomerRecipientListRes {
  readonly customer_id!: number;
  readonly name?: string;
  readonly phone_number?: string;
  readonly call_urgency?: string;
}

class PaginatedRecipientRes {
  readonly page_number!: number;
  readonly page_size!: number;
  readonly total_pages!: number;
  readonly total_records!: number;
  readonly data!: RecipientsRes[];
}

class CustomerRes {
  readonly customer_id!: number;
  readonly name?: string;
  readonly phone_number?: string;
  readonly urgency_level?: string;
  readonly last_blast_time?: Temporal.Instant;
  readonly status?: string; // just for uploaded file
}

class PaginatedCustomerRes {
  readonly page_number!: number;
  readonly page_size!: number;
  readonly total_pages!: number;
  readonly total_records!: number;
  readonly data!: CustomerRes[];
}

export {
  RecipientsRes,
  PaginatedRecipientRes,
  CustomerRes,
  PaginatedCustomerRes,
};
