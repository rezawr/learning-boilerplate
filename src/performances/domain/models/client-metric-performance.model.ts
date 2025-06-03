import { CURRENCY } from 'src/common/currency';

class DailyClientMetricRecord {
  constructor(
    public rmId: string,
    public date: Date,
    public userId: number,
    public rmName: string,
    public userName: string,
    public depositCount: number,
    public depositAmount: number,
    public withdrawalCount: number,
    public withdrawalAmount: number,
    public buyTradeCount: number,
    public buyTradeAmount: number,
    public sellTradeCount: number,
    public sellTradeAmount: number,
    public netDepositAmount: number,
    public currency: CURRENCY,
  ) {}
}

interface PaginatedDailyClientMetricRecord {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: DailyClientMetricRecord[];
}

enum DAILY_CLIENT_METRIC_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  DEPOSIT_COUNT = 'count_daily_deposits',
  DEPOSIT_AMOUNT = 'daily_deposit_value_usd',
  WITHDRAWAL_COUNT = 'count_daily_withdrawals',
  WITHDRAWAL_AMOUNT = 'daily_withdrawal_value_usd',
  BUY_TRADE_COUNT = 'count_daily_buy_trades',
  BUY_TRADE_AMOUNT = 'daily_buy_trade_value_usd',
  SELL_TRADE_COUNT = 'count_daily_sell_trades',
  SELL_TRADE_AMOUNT = 'daily_sell_trade_value_usd',
  NET_DEPOSIT_AMOUNT = 'daily_net_deposit_value_usd',
}
enum DAILY_CLIENT_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  DEPOSIT_COUNT = 'count_daily_deposits',
  DEPOSIT_AMOUNT = 'daily_deposit_value_usd',
}
enum DAILY_CLIENT_WITHDRAWAL_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  WITHDRAWAL_COUNT = 'count_daily_withdrawals',
  WITHDRAWAL_AMOUNT = 'daily_withdrawal_value_usd',
}
enum DAILY_CLIENT_BUY_TRADE_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  BUY_TRADE_COUNT = 'count_daily_buy_trades',
  BUY_TRADE_AMOUNT = 'daily_buy_trade_value_usd',
}
enum DAILY_CLIENT_SELL_TRADE_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  SELL_TRADE_COUNT = 'count_daily_sell_trades',
  SELL_TRADE_AMOUNT = 'daily_sell_trade_value_usd',
}
enum DAILY_CLIENT_NET_DEPOSIT_COLUMN {
  RM_ID = 'rm_id',
  DATE_ID = 'date_id',
  USER_ID = 'user_id',
  USER_NAME = 'user_name',
  RM_NAME = 'rm_name',
  NET_DEPOSIT_AMOUNT = 'daily_net_deposit_value_usd',
}

export {
  DailyClientMetricRecord,
  PaginatedDailyClientMetricRecord,
  DAILY_CLIENT_METRIC_COLUMN,
  DAILY_CLIENT_BUY_TRADE_COLUMN,
  DAILY_CLIENT_DEPOSIT_COLUMN,
  DAILY_CLIENT_NET_DEPOSIT_COLUMN,
  DAILY_CLIENT_SELL_TRADE_COLUMN,
  DAILY_CLIENT_WITHDRAWAL_COLUMN,
};
