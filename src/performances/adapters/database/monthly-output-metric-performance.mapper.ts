import { Injectable } from '@nestjs/common';
import { MonthlyAggregatedMetricRecord } from 'src/performances/domain/models/output-metric-performance.model';
import { CURRENCY } from 'src/common/currency';
import { MonthlyAggregatedMetricEntity } from './entities/redshift/monthly-output-metrics.entity';

@Injectable()
export class MonthlyAggregatedMetricPerformanceDataMapper {
  toRecord(
    startDate: Date,
    endDate: Date,
    data: MonthlyAggregatedMetricEntity,
  ): MonthlyAggregatedMetricRecord {
    return new MonthlyAggregatedMetricRecord(
      data.rm_id,
      data.rm_name,
      startDate,
      endDate,
      +data.total_users_count,
      +data.count_monthly_deposits,
      +data.monthly_deposit_value_usd,
      +data.perc_count_monthly_deposits_change,
      +data.perc_monthly_deposit_value_usd_change,
      +data.count_monthly_withdrawals,
      +data.monthly_withdrawal_value_usd,
      +data.perc_count_monthly_withdrawals_change,
      +data.perc_monthly_withdrawal_value_usd_change,
      +data.monthly_net_deposit_value_usd,
      +data.perc_monthly_net_deposit_value_usd_change,
      +data.count_monthly_buy_trades,
      +data.monthly_buy_trade_value_usd,
      +data.perc_count_monthly_buy_trades_change,
      +data.perc_monthly_buy_trade_value_usd_change,
      +data.count_monthly_sell_trades,
      +data.monthly_sell_trade_value_usd,
      +data.perc_count_monthly_sell_trades_change,
      +data.perc_monthly_sell_trade_value_usd_change,
      'month',
      CURRENCY.USD,
    );
  }
}
