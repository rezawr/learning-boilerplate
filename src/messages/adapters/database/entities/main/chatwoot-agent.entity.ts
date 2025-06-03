import {
  Entity,
  PrimaryKey,
  Property,
  OneToOne,
  StringType,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { v4 } from 'uuid';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

@Entity({ tableName: 'chatwoot_agent' })
export class ChatwootAgentEntity extends BaseEntity {
  @PrimaryKey({ type: StringType })
  id: string = v4();

  @OneToOne(() => UserEntity, customer => customer.chatwootAgent, {
    lazy: true,
    owner: true,
  })
  user!: UserEntity;

  @Property()
  chatwootAgentId!: number;
}
