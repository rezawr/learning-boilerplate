import { Inject, Injectable } from '@nestjs/common';
import {
  Message,
  MessagePrincipal,
  RecipientPrincipal,
  RecipientRecord,
  MessageRecord,
} from 'src/messages/domain/models/message.model';
import { WhatsappMessageEntity } from './entities/main/whatsapp-message.entity';
import { WhatsappMessageRecipientEntity } from './entities/main/whatsapp-message-recipient.entity';
import { MainCustomerDataMapper } from 'src/customers/adapters/database/main/customer.mapper';
import { WhatsappMessageTemplateEntity } from './entities/main/whatsapp-message-template.entity';
import { Temporal } from '@js-temporal/polyfill';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';
import { WhatsappMessageTemplateMapper } from './whatsapp-message-template.mapper';

@Injectable()
export class WhatsappMessageMapper {
  constructor(
    // @InjectEntityManager(contexts.MAIN)
    // private readonly db: EntityManager,
    @Inject(MainCustomerDataMapper)
    private readonly customerMapper: MainCustomerDataMapper,
    @Inject(WhatsappMessageTemplateMapper)
    private readonly messageTemplateMapper: WhatsappMessageTemplateMapper,
  ) {}

  fromDomain(
    messageTemplateReference: WhatsappMessageTemplateEntity,
    principal: MessageRecord,
    customerReferences: CustomerEntity[],
  ): WhatsappMessageEntity {
    if (!principal.senderName)
      throw new Error('Sender name not found in message record');
    const entity = new WhatsappMessageEntity();

    entity.broadcastName = principal.name;
    entity.messageTemplate = messageTemplateReference;
    entity.senderName = principal.senderName;
    entity.sendingTime = new Date(principal.sendingTime.epochMilliseconds);

    if (!principal.messageRecipientsPrincipal)
      throw new Error('The message recipient cannot be empty.');
    principal.messageRecipientsPrincipal.forEach(item => {
      // if (!item.customer)
      //   throw new Error('Customer not found in the record.');
      const customer = customerReferences[item.record.customerId];
      const recipient = new WhatsappMessageRecipientEntity();
      recipient.customer = customer;
      recipient.whatsappMessageId = item.chatwootMessageId;
      recipient.status = item.record.status;

      entity.recipients.add(recipient);
    });

    return entity;
  }

  toDomain(id: string, entity: WhatsappMessageEntity): MessagePrincipal {
    const messageRecipientRecord: RecipientRecord[] = [];
    const messageRecipientPrincipal: RecipientPrincipal[] = [];

    entity.recipients.getItems().forEach(element => {
      const record = new RecipientRecord(element.customer.id, element.status);
      messageRecipientRecord.push(record);

      const principal = new RecipientPrincipal(
        element.whatsappMessageId,
        record,
        element.id,
      );
      messageRecipientPrincipal.push(principal);
    });

    const principal = new MessagePrincipal(
      new MessageRecord(
        entity.broadcastName,
        entity.messageTemplate.id,
        Temporal.Instant.fromEpochMilliseconds(entity.sendingTime.valueOf()),
        messageRecipientRecord,
        entity.senderName,
        messageRecipientPrincipal,
      ),
      id,
    );

    return principal;
  }

  toResponse(
    entity: WhatsappMessageEntity,
    template: WhatsappMessageTemplateEntity,
  ): Message {
    const principal = this.toDomain(entity.id, entity);
    const templatePrincipal = this.messageTemplateMapper.toDomain(
      template.id,
      template,
    );
    return new Message(principal, templatePrincipal);
  }
}
