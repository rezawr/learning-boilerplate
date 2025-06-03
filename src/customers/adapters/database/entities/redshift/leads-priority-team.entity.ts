import { Entity, PrimaryKey, Property, types } from '@mikro-orm/core';

@Entity({ tableName: 'dbt_tr8data.leads_priority_team' })
export class LeadsPriorityTeamEntity {
  @PrimaryKey({ type: types.bigint })
  user_id!: number;

  @Property()
  assigned_rm_name!: string;

  @Property({ type: types.bigint, nullable: true })
  assignment_grouping!: number;

  @Property({ nullable: true })
  assignment_date!: Date;

  @Property({ nullable: true })
  first_1k_deposit_date!: Date;

  @Property({ nullable: true })
  last_deposit_date!: Date;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  cum_deposit_value_usd_after_last_deposit!: number;

  @Property({ type: types.bigint, nullable: true })
  number_of_deposit_days!: number;

  @Property({ columnType: 'double precision', nullable: true })
  portfolio_value_usd!: number;
}
