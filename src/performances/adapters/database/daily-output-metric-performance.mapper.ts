import { Injectable } from '@nestjs/common';
import {
  DailyOutputMetricRecord,
  DailyOutputMetricRecordWithAggregatedProperties,
} from 'src/performances/domain/models/output-metric-performance.model';
import { DailyOutputMetricEntity } from './entities/redshift/daily-output-metric.entity';
import { CURRENCY } from 'src/common/currency';

@Injectable()
export class DailyOutputMetricPerformanceDataMapper {
  toRecord(data: DailyOutputMetricEntity): DailyOutputMetricRecord {
    return new DailyOutputMetricRecord(
      data.rm_id,
      data.rm_name,
      data.date_id,
      +data.total_users_count,
      +data.count_daily_deposits,
      +data.daily_deposit_value_usd,
      +data.count_daily_withdrawals,
      +data.daily_withdrawal_value_usd,
      +data.daily_net_deposit_value_usd,
      +data.count_daily_buy_trades,
      +data.daily_buy_trade_value_usd,
      +data.count_daily_sell_trades,
      +data.daily_sell_trade_value_usd,
      +data.daily_total_revenue_usd,
      'day',
      CURRENCY.USD,
    );
  }
  toAggregatedRecord(
    data: DailyOutputMetricEntity,
  ): DailyOutputMetricRecordWithAggregatedProperties {
    return new DailyOutputMetricRecordWithAggregatedProperties(
      data.rm_id,
      data.rm_name,
      +data.daily_deposit_value_usd,
      +data.daily_withdrawal_value_usd,
      +data.daily_buy_trade_value_usd,
      +data.daily_sell_trade_value_usd,
      +data.daily_net_deposit_value_usd,
      +data.count_daily_deposits,
      +data.count_daily_withdrawals,
      +data.count_daily_buy_trades,
      +data.count_daily_sell_trades,
      +data.total_users_count,
      'day',
      CURRENCY.USD,
    );
  }
}
