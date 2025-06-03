import {
  Collection,
  Entity,
  ManyToMany,
  PrimaryKey,
  Property,
  Unique,
} from '@mikro-orm/core';
import { BaseEntity } from '../../../../../common/base.entity';
import { CustomerEntity as GtiCustomerEntity } from './customer.entity';

@Entity({ tableName: 'labels' })
export class LabelEntity extends BaseEntity {
  @PrimaryKey()
  id!: number;

  @ManyToMany(() => GtiCustomerEntity, customer => customer.labels, {
    pivotTable: 'label_user',
    joinColumn: 'label_id',
    inverseJoinColumn: 'user_id',
  })
  customers = new Collection<GtiCustomerEntity>(this);

  @Property()
  @Unique()
  code!: string | null;

  @Property()
  name!: string | null;

  @Property()
  description!: string | null;

  // @Property()
  // isSystemGenerated!: boolean | null;
}
