import { Entity, ManyToOne } from '@mikro-orm/core';
import { UserEntity } from './user.entity';
import { BaseEntity } from '../../../../../common/base.entity';

@Entity({ tableName: 'manager_rm' })
export class ManagerRmEntity extends BaseEntity {
  @ManyToOne(() => UserEntity, { primary: true, fieldName: 'manager_id' })
  manager!: UserEntity;

  @ManyToOne(() => UserEntity, { primary: true, fieldName: 'rm_id' })
  rm!: UserEntity;
}
