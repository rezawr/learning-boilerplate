import { Entity, ManyToOne, Property } from '@mikro-orm/core';
import { UserEntity } from './user.entity';
import { BaseEntity } from '../../../../../common/base.entity';

@Entity({ tableName: 'customer_user_history' })
export class CustomerUserHistoryEntity extends BaseEntity {
  @ManyToOne(() => UserEntity, { primary: true })
  user!: UserEntity;

  @Property({ primary: true })
  customer_id!: number;

  @Property({ primary: true })
  assignment_modified_at!: Date; // the date of the assignment is modified (either assigned or unassigned)

  @Property({ nullable: true })
  is_assigned!: boolean; //assigned if true, unassigned if false
}
