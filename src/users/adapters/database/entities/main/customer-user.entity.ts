import { Entity, ManyToOne, Property } from '@mikro-orm/core';
import { UserEntity } from './user.entity';
import { BaseEntity } from '../../../../../common/base.entity';

@Entity({ tableName: 'customer_user' })
export class CustomerUserEntity extends BaseEntity {
  @ManyToOne(() => UserEntity, { primary: true })
  user!: UserEntity;

  // @ManyToOne(() => MainCustomerEntity, { primary: true })
  // customer!: MainCustomerEntity;

  @Property({ primary: true })
  customerId!: number;

  @Property({ nullable: true })
  createdAt!: Date;
}
