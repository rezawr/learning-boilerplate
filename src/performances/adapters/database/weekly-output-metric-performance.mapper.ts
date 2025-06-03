import { Injectable } from '@nestjs/common';
import { WeeklyOutputMetricEntity } from './entities/redshift/weekly-output-metric.entity';
import {
  GenericAmountOutputMetricRecord,
  GenericCountOutputMetricRecord,
  GenericAmountAndCountOutputMetricRecord,
  GenericOutputMetricDetailsRecord,
  GenericOutputMetricRecord,
  GenericOutputMetricPrincipal,
  GenericAggregatedMetricPrincipal,
} from 'src/performances/domain/models/output-metric-performance.model';
import { CURRENCY } from 'src/common/currency';

@Injectable()
export class WeeklyOutputMetricPerformanceDataMapper {
  toRecord(
    data: WeeklyOutputMetricEntity,
    startDate: Date,
    endDate: Date,
  ): GenericOutputMetricDetailsRecord {
    return new GenericOutputMetricDetailsRecord(
      data.rm_id,
      data.rm_name,
      startDate,
      endDate,
      +data.total_users_count ?? 0,
      +data.count_weekly_deposits ?? 0,
      +data.prev_count_weekly_deposits ?? 0,
      +data.perc_count_weekly_deposits_change ?? 0,
      +data.weekly_deposit_value_usd ?? 0,
      +data.prev_weekly_deposit_value_usd ?? 0,
      +data.perc_weekly_deposit_value_usd_change ?? 0,
      +data.count_weekly_withdrawals ?? 0,
      +data.prev_count_weekly_withdrawals ?? 0,
      +data.perc_count_weekly_withdrawals_change ?? 0,
      +data.weekly_withdrawal_value_usd ?? 0,
      +data.prev_weekly_withdrawal_value_usd ?? 0,
      +data.perc_weekly_withdrawal_value_usd_change ?? 0,
      +data.count_weekly_buy_trades ?? 0,
      +data.prev_count_weekly_buy_trades ?? 0,
      +data.perc_count_weekly_buy_trades_change ?? 0,
      +data.weekly_buy_trade_value_usd ?? 0,
      +data.prev_weekly_buy_trade_value_usd ?? 0,
      +data.perc_weekly_buy_trade_value_usd_change ?? 0,
      +data.count_weekly_sell_trades ?? 0,
      +data.prev_count_weekly_sell_trades ?? 0,
      +data.perc_count_weekly_sell_trades_change ?? 0,
      +data.weekly_sell_trade_value_usd ?? 0,
      +data.prev_weekly_sell_trade_value_usd ?? 0,
      +data.perc_weekly_sell_trade_value_usd_change ?? 0,
      +data.weekly_total_revenue_usd ?? 0,
      +data.prev_weekly_total_revenue_usd ?? 0,
      +data.perc_weekly_total_revenue_usd_change ?? 0,
      +data.avg_weekly_session_length_second ?? 0,
      +data.prev_avg_weekly_session_length_second ?? 0,
      +data.perc_avg_weekly_session_length_second_change ?? 0,
      +data.total_churn_users ?? 0,
      +data.prev_total_churn_users ?? 0,
      +data.perc_total_churn_users_change ?? 0,
      +data.portfolio_value_usd_end_of_week ?? 0,
      +data.prev_portfolio_value_usd_end_of_week ?? 0,
      +data.perc_portfolio_value_usd_end_of_week_change ?? 0,
      +data.weekly_net_deposit_value_usd ?? 0,
      +data.prev_weekly_net_deposit_value_usd ?? 0,
      +data.perc_weekly_net_deposit_value_usd_change ?? 0,
    );
  }

  toDepositOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountAndCountOutputMetricRecord {
    return new GenericAmountAndCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.countWeeklyDeposits,
      data.prevCountWeeklyDeposits,
      data.percCountWeeklyDepositsChange,
      data.weeklyDepositValueUsd,
      data.prevWeeklyDepositValueUsd,
      data.percWeeklyDepositValueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toWithdrawalOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountAndCountOutputMetricRecord {
    return new GenericAmountAndCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.countWeeklyWithdrawals,
      data.prevCountWeeklyWithdrawals,
      data.percCountWeeklyWithdrawalsChange,
      data.weeklyWithdrawalValueUsd,
      data.prevWeeklyWithdrawalValueUsd,
      data.percWeeklyWithdrawalValueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toBuyTradeOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountAndCountOutputMetricRecord {
    return new GenericAmountAndCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.countWeeklyBuyTrades,
      data.prevCountWeeklyBuyTrades,
      data.percCountWeeklyBuyTradesChange,
      data.weeklyBuyTradeValueUsd,
      data.prevWeeklyBuyTradeValueUsd,
      data.percWeeklyBuyTradeValueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toSellTradeOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountAndCountOutputMetricRecord {
    return new GenericAmountAndCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.countWeeklySellTrades,
      data.prevCountWeeklySellTrades,
      data.percCountWeeklySellTradesChange,
      data.weeklySellTradeValueUsd,
      data.prevWeeklySellTradeValueUsd,
      data.percWeeklySellTradeValueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toRevenueOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountOutputMetricRecord {
    return new GenericAmountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.weeklyTotalRevenueUsd,
      data.prevWeeklyTotalRevenueUsd,
      data.percWeeklyTotalRevenueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toCustomerSessionOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericCountOutputMetricRecord {
    return new GenericCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.avgWeeklySessionLengthSecond,
      data.prevAvgWeeklySessionLengthSecond,
      data.percAvgWeeklySessionLengthSecondChange,
      data.startDate,
      data.endDate,
    );
  }

  toChurnOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericCountOutputMetricRecord {
    return new GenericCountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.totalChurnUsers,
      data.prevTotalChurnUsers,
      data.percTotalChurnUsersChange,
      data.startDate,
      data.endDate,
    );
  }

  toPortfolioOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountOutputMetricRecord {
    return new GenericAmountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.portfolioValueUsdEndOfWeek,
      data.prevPortfolioValueUsdEndOfWeek,
      data.percPortfolioValueUsdEndOfWeekChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toNetDepositOutputMetricRecord(
    data: GenericOutputMetricDetailsRecord,
    period: string,
  ): GenericAmountOutputMetricRecord {
    return new GenericAmountOutputMetricRecord(
      period,
      data.totalUsersCount,
      data.weeklyNetDepositValueUsd,
      data.prevWeeklyNetDepositValueUsd,
      data.percWeeklyNetDepositValueUsdChange,
      CURRENCY.USD,
      data.startDate,
      data.endDate,
    );
  }

  toWeeklyOutputMetricRecord(
    weeklyOutputMetric: GenericOutputMetricDetailsRecord,
  ): GenericOutputMetricRecord {
    const deposit = this.toDepositOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const Withdrawal = this.toWithdrawalOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const netDeposit = this.toNetDepositOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const buyTrade = this.toBuyTradeOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const sellTrade = this.toSellTradeOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const revenue = this.toRevenueOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const customerSession = this.toCustomerSessionOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );
    const churn = this.toChurnOutputMetricRecord(weeklyOutputMetric, 'week');
    const portfolio = this.toPortfolioOutputMetricRecord(
      weeklyOutputMetric,
      'week',
    );

    return new GenericOutputMetricRecord(
      deposit,
      Withdrawal,
      netDeposit,
      buyTrade,
      sellTrade,
      revenue,
      customerSession,
      portfolio,
      churn,
    );
  }

  toWeeklyOutputMetricPrincipal(
    rmId: string,
    rmName: string,
    weeklyOutputMetric: GenericOutputMetricDetailsRecord,
  ): GenericOutputMetricPrincipal {
    const genericOutputMetricRecord =
      this.toWeeklyOutputMetricRecord(weeklyOutputMetric);

    return new GenericOutputMetricPrincipal(
      rmId,
      rmName,
      genericOutputMetricRecord,
    );
  }

  toWeeklyAggregatedMetricPrincipal(
    rmId: string,
    rmName: string,
    weeklyOutputMetric:
      | GenericAmountAndCountOutputMetricRecord
      | GenericAmountOutputMetricRecord
      | GenericCountOutputMetricRecord,
  ): GenericAggregatedMetricPrincipal {
    return new GenericAggregatedMetricPrincipal(
      rmId,
      rmName,
      weeklyOutputMetric,
    );
  }
}
