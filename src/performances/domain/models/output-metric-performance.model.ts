import { CURRENCY } from 'src/common/currency';

class DailyOutputMetricRecord {
  constructor(
    public rmId: string,
    public rmName: string,
    public date: Date,
    public numberOfCustomer: number,
    public depositCount: number,
    public depositAmount: number,
    public withdrawalCount: number,
    public withdrawalAmount: number,
    public netDepositAmount: number,
    public buyTradeCount: number,
    public buyTradeAmount: number,
    public sellTradeCount: number,
    public sellTradeAmount: number,
    public totalRevenue: number,
    public period: string,
    public currency: CURRENCY,
  ) {}
}

class DailyOutputMetricRecordWithAggregatedProperties {
  constructor(
    public rmId: string,
    public rmName: string,
    public aggregatedDepositAmount: number,
    public aggregatedWithdrawalAmount: number,
    public aggregatedNetDepositAmount: number,
    public aggregatedBuyTradeAmount: number,
    public aggregatedSellTradeAmount: number,
    public aggregatedDepositCount: number,
    public aggregatedWithdrawalCount: number,
    public aggregatedBuyTradeCount: number,
    public aggregatedSellTradeCount: number,
    public aggregatedTotalUserCount: number,
    public period: string,
    public currency: CURRENCY,
  ) {}
}

interface PaginatedDailyOutputMetricRecord {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: DailyOutputMetricRecord[];
}

class GenericOutputMetricDetailsRecord {
  constructor(
    public rmId: string,
    public rmName: string,
    public startDate: Date,
    public endDate: Date,
    public totalUsersCount: number,
    public countWeeklyDeposits: number,
    public prevCountWeeklyDeposits: number,
    public percCountWeeklyDepositsChange: number,
    public weeklyDepositValueUsd: number,
    public prevWeeklyDepositValueUsd: number,
    public percWeeklyDepositValueUsdChange: number,
    public countWeeklyWithdrawals: number,
    public prevCountWeeklyWithdrawals: number,
    public percCountWeeklyWithdrawalsChange: number,
    public weeklyWithdrawalValueUsd: number,
    public prevWeeklyWithdrawalValueUsd: number,
    public percWeeklyWithdrawalValueUsdChange: number,
    public countWeeklyBuyTrades: number,
    public prevCountWeeklyBuyTrades: number,
    public percCountWeeklyBuyTradesChange: number,
    public weeklyBuyTradeValueUsd: number,
    public prevWeeklyBuyTradeValueUsd: number,
    public percWeeklyBuyTradeValueUsdChange: number,
    public countWeeklySellTrades: number,
    public prevCountWeeklySellTrades: number,
    public percCountWeeklySellTradesChange: number,
    public weeklySellTradeValueUsd: number,
    public prevWeeklySellTradeValueUsd: number,
    public percWeeklySellTradeValueUsdChange: number,
    public weeklyTotalRevenueUsd: number,
    public prevWeeklyTotalRevenueUsd: number,
    public percWeeklyTotalRevenueUsdChange: number,
    public avgWeeklySessionLengthSecond: number,
    public prevAvgWeeklySessionLengthSecond: number,
    public percAvgWeeklySessionLengthSecondChange: number,
    public totalChurnUsers: number,
    public prevTotalChurnUsers: number,
    public percTotalChurnUsersChange: number,
    public portfolioValueUsdEndOfWeek: number,
    public prevPortfolioValueUsdEndOfWeek: number,
    public percPortfolioValueUsdEndOfWeekChange: number,
    public weeklyNetDepositValueUsd: number,
    public prevWeeklyNetDepositValueUsd: number,
    public percWeeklyNetDepositValueUsdChange: number,
  ) {}
}

interface PaginatedGenericOutputMetricDetailsRecord {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  records: GenericOutputMetricDetailsRecord[];
}

interface IGenericAmountAndCountOutputMetricRecord {
  period: string;
  numberOfCustomer: number;
  currentCount: number;
  previousCount: number;
  countChangePercentage: number;
  currentAmount: number;
  previousAmount: number;
  amountChangePercentage: number;
  currency: CURRENCY;
  startDate: Date;
  endDate: Date;
  targetCount?: number;
  targetAmount?: number;
}

interface IGenericAmountOutputMetricRecord {
  period: string;
  numberOfCustomer: number;
  currentAmount: number;
  previousAmount: number;
  amountChangePercentage: number;
  currency: CURRENCY;
  startDate: Date;
  endDate: Date;
  targetAmount?: number;
}

interface IGenericCountOutputMetricRecord {
  period: string;
  numberOfCustomer: number;
  currentCount: number;
  previousCount: number;
  countChangePercentage: number;
  startDate: Date;
  endDate: Date;
  targetCount?: number;
}

class GenericAmountAndCountOutputMetricRecord
  implements IGenericAmountAndCountOutputMetricRecord
{
  constructor(
    public period: string,
    public numberOfCustomer: number,
    public currentCount: number,
    public previousCount: number,
    public countChangePercentage: number,
    public currentAmount: number,
    public previousAmount: number,
    public amountChangePercentage: number,
    public currency: CURRENCY,
    public startDate: Date,
    public endDate: Date,
    public targetCount?: number,
    public targetAmount?: number,
  ) {}

  get amountProgressPercentage() {
    if (this.targetAmount) return this.currentAmount / this.targetAmount;
  }
  get countProgressPercentage() {
    if (this.targetCount) return this.currentCount / this.targetCount;
  }
}

class GenericAmountOutputMetricRecord
  implements IGenericAmountOutputMetricRecord
{
  constructor(
    public period: string,
    public numberOfCustomer: number,
    public currentAmount: number,
    public previousAmount: number,
    public amountChangePercentage: number,
    public currency: CURRENCY,
    public startDate: Date,
    public endDate: Date,
    public targetCount?: number,
    public targetAmount?: number,
  ) {}

  get amountProgressPercentage() {
    if (this.targetAmount) return this.currentAmount / this.targetAmount;
  }
}

class GenericCountOutputMetricRecord
  implements IGenericCountOutputMetricRecord
{
  constructor(
    public period: string,
    public numberOfCustomer: number,
    public currentCount: number,
    public previousCount: number,
    public countChangePercentage: number,
    public startDate: Date,
    public endDate: Date,
    public targetCount?: number,
    public targetAmount?: number,
  ) {}

  get countProgressPercentage() {
    if (this.targetCount) return this.currentCount / this.targetCount;
  }
}

class GenericOutputMetricRecord {
  constructor(
    public deposit: GenericAmountAndCountOutputMetricRecord,
    public withdrawal: GenericAmountAndCountOutputMetricRecord,
    public netDeposit: GenericAmountOutputMetricRecord,
    public buyTrade: GenericAmountAndCountOutputMetricRecord,
    public sellTrade: GenericAmountAndCountOutputMetricRecord,
    public revenue: GenericAmountOutputMetricRecord,
    public customerSession: GenericCountOutputMetricRecord,
    public portfolio: GenericAmountOutputMetricRecord,
    public churn: GenericCountOutputMetricRecord,
  ) {}
}

class GenericOutputMetricPrincipal {
  constructor(
    readonly userId: string,
    readonly userName: string,
    readonly record: GenericOutputMetricRecord,
  ) {}
}

interface PaginatedGenericOutputMetricDetailsPrincipals {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  principals: GenericOutputMetricPrincipal[];
}

class GenericAggregatedMetricPrincipal {
  constructor(
    readonly userId: string,
    readonly userName: string,
    readonly record:
      | GenericAmountAndCountOutputMetricRecord
      | GenericAmountOutputMetricRecord
      | GenericCountOutputMetricRecord,
  ) {}
}

interface PaginatedGenericAggregatedMetricDetailsPrincipals {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  principals: GenericAggregatedMetricPrincipal[];
}

class MonthlyAggregatedMetricRecord {
  constructor(
    public rmId: string,
    public rmName: string,
    public startDate: Date,
    public endDate: Date,
    public numberOfCustomer: number,
    public depositCount: number,
    public depositAmount: number,
    public percDepositCount: number,
    public percDepositAmount: number,
    public withdrawalCount: number,
    public withdrawalAmount: number,
    public percWithdrawalCount: number,
    public percWithdrawalAmount: number,
    public netDepositAmount: number,
    public percNetDepositAmount: number,
    public buyTradeCount: number,
    public buyTradeAmount: number,
    public percBuyTradeCount: number,
    public percBuyTradeAmount: number,
    public sellTradeCount: number,
    public sellTradeAmount: number,
    public percSellTradeCount: number,
    public percSellTradeAmount: number,
    public period: string,
    public currency: CURRENCY,
  ) {}
}
interface PaginatedMonthlyAggregatedMetricRecord {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: MonthlyAggregatedMetricRecord[];
}
enum MONTHLY_AGGREGATED_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  MONTH_ID = 'month_id',
  RM_NAME = 'rm_name',
  DEPOSIT_COUNT = 'count_monthly_deposits',
  DEPOSIT_AMOUNT = 'monthly_deposit_value_usd',
  PERC_AMOUNT = 'perc_monthly_deposit_value_usd_change',
  PERC_COUNT = 'perc_count_monthly_deposits_change',
}
enum MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN {
  RM_ID = 'rm_id',
  MONTH_ID = 'month_id',
  RM_NAME = 'rm_name',
  WITHDRAWAL_COUNT = 'count_monthly_withdrawals',
  WITHDRAWAL_AMOUNT = 'monthly_withdrawal_value_usd',
  PERC_AMOUNT = 'perc_monthly_withdrawal_value_usd_change',
  PERC_COUNT = 'perc_count_monthly_withdrawals_change',
}
enum MONTHLY_AGGREGATED_BUY_TRADE_COLUMN {
  RM_ID = 'rm_id',
  MONTH_ID = 'month_id',
  RM_NAME = 'rm_name',
  BUY_TRADE_COUNT = 'count_monthly_buy_trades',
  BUY_TRADE_AMOUNT = 'monthly_buy_trade_value_usd',
  PERC_AMOUNT = 'perc_monthly_buy_trade_value_usd_change',
  PERC_COUNT = 'perc_count_monthly_buy_trades_change',
}
enum MONTHLY_AGGREGATED_SELL_TRADE_COLUMN {
  RM_ID = 'rm_id',
  MONTH_ID = 'month_id',
  RM_NAME = 'rm_name',
  SELL_TRADE_COUNT = 'count_monthly_sell_trades',
  SELL_TRADE_AMOUNT = 'monthly_sell_trade_value_usd',
  PERC_AMOUNT = 'perc_monthly_sell_trade_value_usd_change',
  PERC_COUNT = 'perc_count_monthly_sell_trades_change',
}
enum MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  MONTH_ID = 'month_id',
  RM_NAME = 'rm_name',
  NET_DEPOSIT_AMOUNT = 'monthly_net_deposit_value_usd',
  PERC_AMOUNT = 'perc_monthly_net_deposit_value_usd_change',
}

enum WEEKLY_AGGREGATED_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  WEEK_ID = 'week_id',
  RM_NAME = 'rm_name',
  DEPOSIT_COUNT = 'count_weekly_deposits',
  DEPOSIT_AMOUNT = 'weekly_deposit_value_usd',
  PERC_AMOUNT = 'perc_weekly_deposit_value_usd_change',
  PERC_COUNT = 'perc_count_weekly_deposits_change',
}
enum WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN {
  RM_ID = 'rm_id',
  WEEK_ID = 'week_id',
  RM_NAME = 'rm_name',
  WITHDRAWAL_COUNT = 'count_weekly_withdrawals',
  WITHDRAWAL_AMOUNT = 'weekly_withdrawal_value_usd',
  PERC_AMOUNT = 'perc_weekly_withdrawal_value_usd_change',
  PERC_COUNT = 'perc_count_weekly_withdrawals_change',
}
enum WEEKLY_AGGREGATED_BUY_TRADE_COLUMN {
  RM_ID = 'rm_id',
  WEEK_ID = 'week_id',
  RM_NAME = 'rm_name',
  BUY_TRADE_COUNT = 'count_weekly_buy_trades',
  BUY_TRADE_AMOUNT = 'weekly_buy_trade_value_usd',
  PERC_AMOUNT = 'perc_weekly_buy_trade_value_usd_change',
  PERC_COUNT = 'perc_count_weekly_buy_trades_change',
}
enum WEEKLY_AGGREGATED_SELL_TRADE_COLUMN {
  RM_ID = 'rm_id',
  WEEK_ID = 'week_id',
  RM_NAME = 'rm_name',
  SELL_TRADE_COUNT = 'count_weekly_sell_trades',
  SELL_TRADE_AMOUNT = 'weekly_sell_trade_value_usd',
  PERC_AMOUNT = 'perc_weekly_sell_trade_value_usd_change',
  PERC_COUNT = 'perc_count_weekly_sell_trades_change',
}
enum WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  WEEK_ID = 'week_id',
  RM_NAME = 'rm_name',
  NET_DEPOSIT_AMOUNT = 'weekly_net_deposit_value_usd',
  PERC_AMOUNT = 'perc_weekly_net_deposit_value_usd_change',
}

enum AGGREGATED_AMOUNT_FOR_DAILY_METRIC_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
}

enum DAILY_AGGREGATED_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
  DEPOSIT_COUNT = 'count_daily_deposits',
  DEPOSIT_AMOUNT = 'daily_deposit_value_usd',
  PERC_AMOUNT = 'perc_daily_deposit_value_usd_change',
  PERC_COUNT = 'perc_count_daily_deposits_change',
}
enum DAILY_AGGREGATED_WITHDRAWAL_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
  WITHDRAWAL_COUNT = 'count_daily_withdrawals',
  WITHDRAWAL_AMOUNT = 'daily_withdrawal_value_usd',
  PERC_AMOUNT = 'perc_daily_withdrawal_value_usd_change',
  PERC_COUNT = 'perc_count_daily_withdrawals_change',
}
enum DAILY_AGGREGATED_BUY_TRADE_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
  BUY_TRADE_COUNT = 'count_daily_buy_trades',
  BUY_TRADE_AMOUNT = 'daily_buy_trade_value_usd',
  PERC_AMOUNT = 'perc_daily_buy_trade_value_usd_change',
  PERC_COUNT = 'perc_count_daily_buy_trades_change',
}
enum DAILY_AGGREGATED_SELL_TRADE_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
  SELL_TRADE_COUNT = 'count_daily_sell_trades',
  SELL_TRADE_AMOUNT = 'daily_sell_trade_value_usd',
  PERC_AMOUNT = 'perc_daily_sell_trade_value_usd_change',
  PERC_COUNT = 'perc_count_daily_sell_trades_change',
}
enum DAILY_AGGREGATED_NET_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  RM_NAME = 'rm_name',
  NET_DEPOSIT_AMOUNT = 'daily_net_deposit_value_usd',
  PERC_AMOUNT = 'perc_daily_net_deposit_value_usd_change',
}

enum AGGREGATED_METRIC_TYPES {
  DEPOSIT = 'DEPOSIT',
  BUY_TRADE = 'BUY_TRADE',
  SELL_TRADE = 'SELL_TRADE',
  WITHDRAWAL = 'WITHDRAWAL',
  NET_DEPOSIT = 'NET_DEPOSIT',
}

enum AGGREGATED_METRIC_COLUMN_VALUE {
  DEPOSIT = 'daily_deposit_value_usd',
  BUY_TRADE = 'daily_buy_trade_value_usd',
  SELL_TRADE = 'daily_sell_trade_value_usd',
  WITHDRAWAL = 'daily_withdrawal_value_usd',
  NET_DEPOSIT = 'daily_net_deposit_value_usd',
  DEPOSIT_COUNT = 'count_daily_deposits',
  BUY_TRADE_COUNT = 'count_daily_buy_trades',
  SELL_TRADE_COUNT = 'count_daily_sell_trades',
  WITHDRAWAL_COUNT = 'count_daily_withdrawals',
  TOTAL_USERS_COUNT = 'total_users_count',
}

export {
  DailyOutputMetricRecord,
  GenericOutputMetricDetailsRecord,
  PaginatedGenericOutputMetricDetailsRecord,
  GenericAmountAndCountOutputMetricRecord,
  GenericAmountOutputMetricRecord,
  GenericCountOutputMetricRecord,
  GenericOutputMetricRecord,
  GenericOutputMetricPrincipal,
  PaginatedGenericOutputMetricDetailsPrincipals,
  PaginatedDailyOutputMetricRecord,
  MonthlyAggregatedMetricRecord,
  PaginatedMonthlyAggregatedMetricRecord,
  PaginatedGenericAggregatedMetricDetailsPrincipals,
  GenericAggregatedMetricPrincipal,
  DailyOutputMetricRecordWithAggregatedProperties,
};
export {
  MONTHLY_AGGREGATED_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_BUY_TRADE_COLUMN,
  MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_SELL_TRADE_COLUMN,
  MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN,
  WEEKLY_AGGREGATED_BUY_TRADE_COLUMN,
  WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_SELL_TRADE_COLUMN,
  WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN,
  DAILY_AGGREGATED_BUY_TRADE_COLUMN,
  DAILY_AGGREGATED_DEPOSIT_COLUMN,
  DAILY_AGGREGATED_NET_DEPOSIT_COLUMN,
  DAILY_AGGREGATED_SELL_TRADE_COLUMN,
  DAILY_AGGREGATED_WITHDRAWAL_COLUMN,
  AGGREGATED_METRIC_TYPES,
  AGGREGATED_METRIC_COLUMN_VALUE,
  AGGREGATED_AMOUNT_FOR_DAILY_METRIC_COLUMN,
};
