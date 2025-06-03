import { Entity, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { v4 } from 'uuid';
import { RecipientsEntity } from 'src/recipients/adapters/database/entities/main/recipients.entity';

@Entity({ tableName: 'customers_recipients' })
export class CustomersRecipientsEntity extends BaseEntity {
  @PrimaryKey({ type: 'uuid' })
  id: string = v4();

  @ManyToOne(() => RecipientsEntity)
  recipient?: RecipientsEntity;

  @Property()
  customerId!: number;

  @Property({ nullable: true })
  name?: string;

  @Property({ nullable: true })
  phoneNumber?: string;

  @Property({ nullable: true })
  callUrgencyCategory?: string;
}
