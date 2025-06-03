import { Entity, PrimaryKey, Property, types } from '@mikro-orm/core';

@Entity({ tableName: 'dbt_tr8data.leads_retention_team' })
export class LeadsRetentionTeamEntity {
  @PrimaryKey({ type: types.bigint })
  user_id!: number;

  @Property({ nullable: true })
  assigned_rm_name!: string;

  @Property({ type: types.bigint, nullable: true })
  assignment_grouping!: number;

  @Property({ nullable: true })
  assignment_date!: Date;

  @Property({ nullable: true })
  first_deposit_date!: Date;

  @Property({ columnType: 'decimal', precision: 38, scale: 2, nullable: true })
  first_deposit_value_usd!: number;

  @Property({ nullable: true })
  second_deposit_date!: Date;

  @Property({ columnType: 'decimal', precision: 38, scale: 2, nullable: true })
  cum_deposit_value_usd_after_second_deposit!: number;

  @Property({ nullable: true })
  leads_grouping!: string;

  @Property({ nullable: true })
  last_deposit_date!: Date;

  @Property({ columnType: 'decimal', precision: 38, scale: 2, nullable: true })
  cum_deposit_value_usd_after_last_deposit!: number;

  @Property({ type: types.bigint, nullable: true })
  number_of_deposit_days!: number;
}
