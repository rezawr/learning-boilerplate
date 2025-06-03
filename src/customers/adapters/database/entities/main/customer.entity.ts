import {
  Cascade,
  Collection,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryKey,
  Property,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { MAIN_CUSTOMER_STATUS } from 'src/customers/domain/models/customer.model';
import { ChatwootContactEntity } from 'src/messages/adapters/database/entities/main/chatwoot-contact.entity';
import { WhatsappMessageRecipientEntity } from 'src/messages/adapters/database/entities/main/whatsapp-message-recipient.entity';

@Entity({ tableName: 'customers' })
export class CustomerEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  // Note: Cannot add this because when creating CustomerStatusLogEntity, the orm is trying to create CustomerEntity as well, and it will complain of duplicate pKey
  // @OneToMany(() => CustomerStatusLogEntity, history => history.customer, {cascade: []})
  // statusHistory = new Collection<CustomerStatusLogEntity>(this);

  @OneToOne(
    () => ChatwootContactEntity,
    messageContactMap => messageContactMap.customer,
    { nullable: true },
  )
  messageContactMap?: ChatwootContactEntity;

  @OneToMany(
    () => WhatsappMessageRecipientEntity,
    messageRecipient => messageRecipient.customer,
    {
      cascade: [Cascade.PERSIST, Cascade.REMOVE],
    },
  )
  message = new Collection<WhatsappMessageRecipientEntity>(this);

  @Property({ default: MAIN_CUSTOMER_STATUS.NOT_CONTACTED })
  status!: string;

  @Property({ nullable: true })
  remarks!: string[];

  @Property({ nullable: true })
  statusUpdatedAt!: Date;

  @Property({ nullable: true })
  lastCallStartDate!: Date;

  @Property({ columnType: 'timestamptz(0)', nullable: true })
  lastCallEndDate!: Date | null;

  @Property({ nullable: true })
  lastCallStatus!: string;
}
