import { Entity, PrimaryKey, Property, types } from '@mikro-orm/core';

@Entity({
  tableName: 'dbt_tr8data.rpt_gti__raw_daily_rm_users_statistics',
})
export class DailyOutputMetricEntity {
  @PrimaryKey()
  rm_date_id!: string;

  @Property()
  rm_id!: string;

  @Property()
  date_id!: Date;

  @Property({ nullable: true })
  rm_name!: string;

  @Property({ type: types.bigint, nullable: true })
  total_users_count!: number;

  @Property({ type: types.bigint, nullable: true })
  count_daily_deposits!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_daily_deposits!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_daily_deposits_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  daily_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_daily_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_deposit_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_daily_withdrawals!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_daily_withdrawals!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_daily_withdrawals_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  daily_withdrawal_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_daily_withdrawal_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_withdrawal_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_daily_buy_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_daily_buy_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_daily_buy_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  daily_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_daily_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_buy_trade_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_daily_sell_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_daily_sell_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_daily_sell_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  daily_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_daily_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_sell_trade_value_usd_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  daily_total_revenue_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  prev_daily_total_revenue_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_total_revenue_usd_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  avg_daily_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_avg_daily_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_avg_daily_session_length_second_change!: number;

  @Property({ type: types.bigint, nullable: true })
  total_churn_users!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_total_churn_users!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_total_churn_users_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  portfolio_value_usd_end_of_month!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_portfolio_value_usd_end_of_month!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_portfolio_value_usd_end_of_month_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  daily_net_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_daily_net_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_daily_net_deposit_value_usd_change!: number;
}
