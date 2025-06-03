import { Entity, ManyToOne, PrimaryKey, Property } from '@mikro-orm/core';
import { CustomerEntity as MainCustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Entity({ tableName: 'call_logs' })
export class CallLogsEntity {
  @PrimaryKey({ autoincrement: true })
  id!: number;

  @ManyToOne(() => MainCustomerEntity, { cascade: [] })
  customer!: MainCustomerEntity;

  @Property({ nullable: true })
  userId!: string;

  @Property({ nullable: true })
  callStatus!: string;

  @Property({ nullable: true })
  callStartDate!: Date;

  @Property({ nullable: true })
  callEndDate?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
