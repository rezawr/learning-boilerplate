import {
  Collection,
  Entity,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { v4 } from 'uuid';
import { CustomersRecipientsEntity } from './customers-recipients.entity';

@Entity({ tableName: 'recipients' })
export class RecipientsEntity extends BaseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @Property({ type: 'text' })
  groupName!: string;

  @OneToMany(() => CustomersRecipientsEntity, recipient => recipient.recipient)
  customerRecipients = new Collection<CustomersRecipientsEntity>(this);
}
