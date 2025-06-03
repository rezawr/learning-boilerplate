import { Entity, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Entity({ tableName: 'customer_status_logs' })
export class CustomerStatusLogEntity {
  @PrimaryKey({ autoincrement: true })
  id!: number;

  @Property({ nullable: true })
  userId!: string;

  @ManyToOne(() => MainCustomerEntity, { cascade: [] })
  customer!: MainCustomerEntity;

  @Property()
  status!: string;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
