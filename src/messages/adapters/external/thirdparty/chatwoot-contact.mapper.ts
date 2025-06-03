import { Injectable } from '@nestjs/common';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';
import { ChatwootContactEntity } from '../../database/entities/main/chatwoot-contact.entity';
import {
  ChatwootContact,
  ChatwootContactPrincipal,
  ChatwootContactRecord,
  ContactRecord,
} from 'src/messages/domain/models/contacts.model';
import { Temporal } from '@js-temporal/polyfill';

@Injectable()
export class ChatwootContactMapper {
  fromRecord(
    customerReference: CustomerEntity,
    domain: ContactRecord,
  ): ChatwootContactEntity {
    const entity = new ChatwootContactEntity();
    entity.customer = customerReference;
    entity.chatwoot_contact_id = domain.chatwootContactId;
    entity.inbox_id = domain.inboxId;
    entity.source_id = domain.sourceId;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);

    return entity;
  }

  toRecord(data: ChatwootContactEntity): ContactRecord {
    return new ContactRecord(
      data.chatwoot_contact_id,
      data.source_id,
      data.inbox_id,
      data.customer.id,
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      Temporal.Instant.fromEpochMilliseconds(data.updatedAt.valueOf()),
    );
  }

  fromChatwootRecord(data: any): ChatwootContactRecord {
    return new ChatwootContactRecord(
      data?.payload.contact.id?.toString() ?? '',
      data?.payload.contact_inbox.source_id,
      data?.payload.contact_inbox.inbox.id,
    );
  }

  toPrincipal(
    data: ChatwootContactEntity,
    chatwootData?: any,
  ): ChatwootContactPrincipal {
    return new ChatwootContactPrincipal(
      data.id,
      this.toRecord(data),
      this.fromChatwootRecord(chatwootData),
    );
  }

  toDomain(data: ChatwootContactEntity, chatwootData?: any): ChatwootContact {
    return new ChatwootContact(this.toPrincipal(data, chatwootData));
  }
}
