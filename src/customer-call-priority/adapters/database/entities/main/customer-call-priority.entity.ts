import { Entity, PrimaryKey, Property } from '@mikro-orm/core';

@Entity({ tableName: 'customer_call_priority' })
export class CustomerCallPriorityEntity {
  @PrimaryKey({ autoincrement: true })
  id!: number;

  @Property()
  userId!: number;

  @Property({ nullable: true })
  userName?: string;

  @Property({ nullable: true })
  phoneNumber?: string;

  @Property({ nullable: true })
  rmId?: string;

  @Property({ nullable: true })
  dateId?: string;

  @Property({ fieldName: 's3_path', nullable: true })
  s3Path?: string;

  @Property({ type: 'float8', nullable: true })
  score?: number;

  @Property({ nullable: true })
  callCategory?: string;

  @Property({ nullable: true })
  callUrgency?: string;

  @Property({ nullable: true })
  callUrgencyCategory?: string;

  @Property({ nullable: true })
  remarks?: string;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  @Property({ nullable: true })
  deletedAt: Date = new Date();
}
