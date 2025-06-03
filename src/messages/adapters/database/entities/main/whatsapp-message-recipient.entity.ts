import {
  Entity,
  Enum,
  ManyToOne,
  PrimaryKey,
  Property,
  StringType,
} from '@mikro-orm/core';
import { BaseEntity } from 'src/common/base.entity';
import { v4 } from 'uuid';
import { WhatsappMessageEntity } from './whatsapp-message.entity';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

export enum DeliveryStatus {
  READ = 'READ',
  DELIVERED = 'DELIVERED',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  SENT = 'SENT',
}

/**
 * WhatsappMessageRecipientEntity class models a recipient of a WhatsApp message within a relational database.
 * This class is tied to the 'whatsapp_message_recipient' table.
 *
 * Usage:
 * This entity is utilized to manage and track the delivery status of messages to individual recipients.
 */

@Entity({ tableName: 'whatsapp_message_recipient' })
export class WhatsappMessageRecipientEntity extends BaseEntity {
  @PrimaryKey({ type: StringType })
  id: string = v4();

  @ManyToOne(() => WhatsappMessageEntity)
  message!: WhatsappMessageEntity;

  @ManyToOne(() => CustomerEntity)
  customer!: CustomerEntity;

  @Property()
  whatsappMessageId!: number;

  @Enum(() => DeliveryStatus)
  status!: DeliveryStatus;
}
