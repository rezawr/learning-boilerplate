import { Temporal } from '@js-temporal/polyfill';
import { GtiCustomerPrincipal } from 'src/customers/domain/models/customer.model';
import { DeliveryStatus } from 'src/messages/adapters/database/entities/main/whatsapp-message-recipient.entity';
import { TemplatePrincipal } from './whatsapp-template.model';

class MessageRecord {
  constructor(
    public name: string,
    public messageTemplateId: number,
    public sendingTime: Temporal.Instant,
    public messageRecipientsRecord: RecipientRecord[],
    public senderName?: string,
    public messageRecipientsPrincipal?: RecipientPrincipal[],
  ) {}
}

class RecipientRecord {
  constructor(
    public customerId: number,
    public status: DeliveryStatus,
  ) {}
}

class RecipientPrincipal {
  constructor(
    readonly chatwootMessageId: number,
    readonly record: RecipientRecord,
    readonly id?: string,
    public gtiCustomer?: GtiCustomerPrincipal,
  ) {}
}

class MessagePrincipal {
  constructor(
    readonly record: MessageRecord,
    readonly id?: string,
  ) {}
}

class Message {
  constructor(
    readonly principal: MessagePrincipal,
    readonly whatsappTemplatePrincipal: TemplatePrincipal,
  ) {}
}

enum VariableMapping {
  CUSTOMER_NAME = 'customer_name',
  COMPANY = 'company',
  USER_ID = 'user_id',
  PHONE_NUMBER = 'phone_number',
  FIRST_NAME = 'first_name',
  LAST_NAME = 'last_name',
}

interface PaginatedMessagePrincipal {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: Message[];
}

export {
  Message,
  MessageRecord,
  MessagePrincipal,
  RecipientRecord,
  RecipientPrincipal,
  PaginatedMessagePrincipal,
  VariableMapping,
};
