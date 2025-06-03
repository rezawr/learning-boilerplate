import {
  Cascade,
  Collection,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryKey,
  Property,
  StringType,
} from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { v4 } from 'uuid';
import { WhatsappMessageTemplateEntity } from './whatsapp-message-template.entity';
import { WhatsappMessageRecipientEntity } from './whatsapp-message-recipient.entity';

/**
 * WhatsappMessageEntity class models a WhatsApp message for storage in a relational database.
 * This class is mapped to the 'whatsapp_message' table.
 *
 * Usage:
 * This entity is used to track and store data regarding messages sent from a system, including details about
 * the template used, the recipients of the message, and timing details.
 */
@Entity({ tableName: 'whatsapp_message' })
export class WhatsappMessageEntity extends BaseEntity {
  @PrimaryKey({ type: StringType })
  id: string = v4();

  @ManyToOne(() => WhatsappMessageTemplateEntity)
  messageTemplate!: WhatsappMessageTemplateEntity;

  @OneToMany(
    () => WhatsappMessageRecipientEntity,
    recipient => recipient.message,
    {
      cascade: [Cascade.PERSIST, Cascade.REMOVE],
    },
  )
  recipients = new Collection<WhatsappMessageRecipientEntity>(this);

  @Property()
  senderName!: string;

  @Property()
  broadcastName!: string;

  @Property()
  sendingTime: Date = new Date();
}
