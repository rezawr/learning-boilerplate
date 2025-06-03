import { Injectable } from '@nestjs/common';
import { CURRENCY } from 'src/common/currency';
import { DailyClientMetricEntity } from './entities/redshift/daily-client-metric.entity';
import { DailyClientMetricRecord } from 'src/performances/domain/models/client-metric-performance.model';

@Injectable()
export class DailyClientMetricPerformanceDataMapper {
  toRecord(data: DailyClientMetricEntity): DailyClientMetricRecord {
    return new DailyClientMetricRecord(
      data.rm_id,
      data.date_id,
      data.user_id,
      data.rm_name,
      data.user_name,
      +data.count_daily_deposits,
      +data.daily_deposit_value_usd,
      +data.count_daily_withdrawals,
      +data.daily_withdrawal_value_usd,
      +data.count_daily_buy_trades,
      +data.daily_buy_trade_value_usd,
      +data.count_daily_sell_trades,
      +data.daily_sell_trade_value_usd,
      +data.daily_net_deposit_value_usd,
      CURRENCY.USD,
    );
  }
}
