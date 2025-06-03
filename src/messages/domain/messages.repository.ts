import { OrderParams } from 'src/common/utils.repository';
import { ChatwootContactEntity } from '../adapters/database/entities/main/chatwoot-contact.entity';
import {
  ChatwootContactPrincipal,
  ChatwootContactRecord,
  ContactRecord,
} from './models/contacts.model';
import { MainCustomerPrincipal } from 'src/customers/domain/models/customer.model';
import { BaseMessage } from '../adapters/external/thirdparty/chatwoot-message.res';
import { ChatwootAgentRecord } from '../adapters/external/thirdparty/chatwoot-agent.res';
import { TemplateComponent } from '../adapters/external/thirdparty/whatsapp-message.req';
import { MessageTemplate } from '../adapters/external/thirdparty/whatsapp-message.res';
import {
  PaginatedTemplatePrincipal,
  TemplatePrincipal,
} from './models/whatsapp-template.model';
import {
  Category,
  Language,
  WhatsappMessageTemplateEntity,
} from '../adapters/database/entities/main/whatsapp-message-template.entity';
import {
  MessagePrincipal,
  MessageRecord,
  PaginatedMessagePrincipal,
} from './models/message.model';
import { WhatsappMessageEntity } from '../adapters/database/entities/main/whatsapp-message.entity';
import { File } from 'src/file/domain/models/files.model';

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

interface SearchOptions<T extends keyof ChatwootContactEntity> {
  filters?: FilterOptions;
  orderBy?: OrderParams<ChatwootContactEntity>;
  limit?: number;
  offset?: number;
  fields?: T[];
}

type QueryOperatorWhatsappTemplate<T> =
  | {
      $in?: T[];
    }
  | T;

type NestedFilterWhatsappTemplate<T> = {
  [K in keyof T]?: T[K] extends object
    ? NestedFilterWhatsappTemplate<T[K]>
    : QueryOperatorWhatsappTemplate<T[K]>;
};

interface FilterOptionsWhatsappTemplate {
  [key: string]: NestedFilterWhatsappTemplate<
    string | number | boolean | Date | number[] | object
  >;
}

interface SearchOptionsWhatsappTemplate<
  T extends keyof WhatsappMessageTemplateEntity,
> {
  limit: number;
  offset: number;
  filters?: FilterOptionsWhatsappTemplate;
  orderBy?: OrderParams<WhatsappMessageTemplateEntity>;
  fields?: T[];
}

type QueryOperatorWhatsappMessage<T> =
  | {
      $in?: T[];
    }
  | T;

type NestedFilterWhatsappMessage<T> = {
  [K in keyof T]?: T[K] extends object
    ? NestedFilterWhatsappMessage<T[K]>
    : QueryOperatorWhatsappMessage<T[K]>;
};

interface FilterOptionsWhatsappMessage {
  [key: string]: NestedFilterWhatsappMessage<
    string | number | boolean | Date | number[] | object
  >;
}

interface SearchOptionsWhatsappMessage<T extends keyof WhatsappMessageEntity> {
  limit: number;
  offset: number;
  filters?: FilterOptionsWhatsappMessage;
  orderBy?: OrderParams<WhatsappMessageEntity>;
  fields?: T[];
}

interface IContactRepository {
  // Contact
  createContact(
    userId: number,
    name: string,
    email: string,
    phoneNumber: string,
    gotradeAccountNumber: string,
  ): Promise<ChatwootContactRecord>;

  // Messaging
  sendMessage(
    chatwootContactId: number,
    chatwootContactSourceId: string,
    message: string,
    chatwootRmId?: number,
    content?: {
      name: string;
      category: string;
      language: string;
      processed_params: any;
    },
  ): Promise<BaseMessage>;

  createAgent(
    email: string,
    name: string,
    role: 'agent' | 'administrator',
  ): Promise<ChatwootAgentRecord>;
}

interface IContactDbRepository {
  create(
    userPrincipal: MainCustomerPrincipal,
    messageRecord: ContactRecord,
  ): Promise<ChatwootContactPrincipal>;
  get(id: string): Promise<ChatwootContactEntity | null>;
  search<T extends keyof ChatwootContactEntity>(
    options: SearchOptions<T>,
  ): Promise<ChatwootContactPrincipal[]>;
  delete(id: string): Promise<void>;
}

interface IWhatsappMessageTemplateRepository {
  createWhatsappTemplate(
    name: string,
    category: Category,
    language: Language,
    templateComponent: TemplateComponent[],
    allowCategoryChange?: boolean,
  ): Promise<MessageTemplate>;
  getWhatsappTemplate(
    whatsappMessageTemplateName?: string,
  ): Promise<MessageTemplate>;
}

interface IWhatsappMessageTemplateDbRepository {
  create(
    whatsappMessageTemplateRecord: TemplatePrincipal,
    fileReference?: File,
  ): Promise<TemplatePrincipal>;
  search<T extends keyof WhatsappMessageTemplateEntity>(
    options: SearchOptionsWhatsappTemplate<T>,
  ): Promise<PaginatedTemplatePrincipal>;
  get(id: number): Promise<TemplatePrincipal | null>;
  update(id: number, principal: TemplatePrincipal): Promise<TemplatePrincipal>;
}

interface IWhatsappMessageDbRepository {
  create(
    messageTemplatePrincipal: TemplatePrincipal,
    messageRecord: MessageRecord,
  ): Promise<MessagePrincipal>;
  search<T extends keyof WhatsappMessageEntity>(
    options: SearchOptionsWhatsappMessage<T>,
  ): Promise<PaginatedMessagePrincipal>;
}

export type {
  IContactRepository,
  IContactDbRepository,
  IWhatsappMessageTemplateRepository,
  IWhatsappMessageTemplateDbRepository,
  IWhatsappMessageDbRepository,
  SearchOptions,
  SearchOptionsWhatsappTemplate,
  SearchOptionsWhatsappMessage,
};
