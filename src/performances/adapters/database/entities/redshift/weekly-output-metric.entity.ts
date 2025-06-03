import { Entity, PrimaryKey, Property, types } from '@mikro-orm/core';

@Entity({
  tableName: 'dbt_tr8data.rpt_gti__raw_weekly_rm_users_statistics',
})
export class WeeklyOutputMetricEntity {
  @PrimaryKey()
  rm_id!: string;

  @PrimaryKey()
  week_id!: Date;

  @Property()
  rm_name!: string;

  @Property({ type: types.bigint, nullable: true })
  total_users_count!: number;

  @Property({ type: types.bigint, nullable: true })
  count_weekly_deposits!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_weekly_deposits!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_weekly_deposits_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  weekly_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_weekly_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_deposit_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_weekly_withdrawals!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_weekly_withdrawals!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_weekly_withdrawals_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  weekly_withdrawal_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_weekly_withdrawal_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_withdrawal_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_weekly_buy_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_weekly_buy_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_weekly_buy_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  weekly_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_weekly_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_buy_trade_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_weekly_sell_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_weekly_sell_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_weekly_sell_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  weekly_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_weekly_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_sell_trade_value_usd_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  weekly_total_revenue_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  prev_weekly_total_revenue_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_total_revenue_usd_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  avg_weekly_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_avg_weekly_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_avg_weekly_session_length_second_change!: number;

  @Property()
  total_churn_users!: number;

  @Property()
  prev_total_churn_users!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_total_churn_users_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  portfolio_value_usd_end_of_week!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_portfolio_value_usd_end_of_week!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_portfolio_value_usd_end_of_week_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  weekly_net_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_weekly_net_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_weekly_net_deposit_value_usd_change!: number;
}
