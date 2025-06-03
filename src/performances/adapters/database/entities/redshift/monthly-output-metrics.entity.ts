import { Entity, PrimaryKey, Property, types } from '@mikro-orm/core';

@Entity({
  tableName: 'dbt_tr8data.rpt_gti__raw_monthly_rm_users_statistics',
})
export class MonthlyAggregatedMetricEntity {
  @PrimaryKey()
  @Property({ columnType: 'date' })
  month_id!: Date;

  @PrimaryKey()
  rm_id!: string;

  @Property()
  rm_name!: string;

  @Property({ type: types.bigint, nullable: true })
  total_users_count!: number;

  @Property({ type: types.bigint, nullable: true })
  count_monthly_deposits!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_monthly_deposits!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_monthly_deposits_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  monthly_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_monthly_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_deposit_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_monthly_withdrawals!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_monthly_withdrawals!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_monthly_withdrawals_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  monthly_withdrawal_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_monthly_withdrawal_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_withdrawal_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_monthly_buy_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_monthly_buy_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_monthly_buy_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  monthly_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_monthly_buy_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_buy_trade_value_usd_change!: number;

  @Property({ type: types.bigint, nullable: true })
  count_monthly_sell_trades!: number;

  @Property({ type: types.bigint, nullable: true })
  prev_count_monthly_sell_trades!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_count_monthly_sell_trades_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  monthly_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_monthly_sell_trade_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_sell_trade_value_usd_change!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  monthly_total_revenue_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 10, nullable: true })
  prev_monthly_total_revenue_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_total_revenue_usd_change!: number;

  @Property({ columnType: 'double precision', nullable: true })
  avg_monthly_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  prev_avg_monthly_session_length_second!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_avg_monthly_session_length_second_change!: number;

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
  monthly_net_deposit_value_usd!: number;

  @Property({ columnType: 'decimal', precision: 38, scale: 4, nullable: true })
  prev_monthly_net_deposit_value_usd!: number;

  @Property({ columnType: 'double precision', nullable: true })
  perc_monthly_net_deposit_value_usd_change!: number;
}
