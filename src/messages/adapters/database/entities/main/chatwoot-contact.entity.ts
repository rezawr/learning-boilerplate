import {
  Entity,
  PrimaryKey,
  Property,
  OneToOne,
  StringType,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { v4 } from 'uuid';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Entity({ tableName: 'chatwoot_contact' })
export class ChatwootContactEntity extends BaseEntity {
  @PrimaryKey({ type: StringType })
  id: string = v4();

  @OneToOne(() => CustomerEntity, customer => customer.messageContactMap, {
    lazy: true,
    owner: true,
  })
  customer!: CustomerEntity;

  @Property()
  chatwoot_contact_id!: string;

  @Property()
  inbox_id!: string;

  @Property()
  source_id!: string;
}
