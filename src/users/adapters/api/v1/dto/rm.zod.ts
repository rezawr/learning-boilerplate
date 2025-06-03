import { z } from 'zod';
import {
  CUSTOMER_COLUMN,
  MAIN_CUSTOMER_REMARK,
  MAIN_CUSTOMER_STATUS,
} from 'src/customers/domain/models/customer.model';
import { CALL_STATUS } from 'src/call-logs/domain/models/call-logs.model';
import {
  DAILY_CLIENT_BUY_TRADE_COLUMN,
  DAILY_CLIENT_DEPOSIT_COLUMN,
  DAILY_CLIENT_NET_DEPOSIT_COLUMN,
  DAILY_CLIENT_SELL_TRADE_COLUMN,
  DAILY_CLIENT_WITHDRAWAL_COLUMN,
} from 'src/performances/domain/models/client-metric-performance.model';
import { advanceQueryReqSchema } from 'src/common/common.zod';
import {
  DAILY_AGGREGATED_BUY_TRADE_COLUMN,
  DAILY_AGGREGATED_DEPOSIT_COLUMN,
  DAILY_AGGREGATED_NET_DEPOSIT_COLUMN,
  DAILY_AGGREGATED_SELL_TRADE_COLUMN,
  DAILY_AGGREGATED_WITHDRAWAL_COLUMN,
  WEEKLY_AGGREGATED_BUY_TRADE_COLUMN,
  WEEKLY_AGGREGATED_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  WEEKLY_AGGREGATED_SELL_TRADE_COLUMN,
  WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN,
} from 'src/performances/domain/models/output-metric-performance.model';

const customerOrderByEnum = z.union([
  z.literal('id'),
  z.literal('-id'),
  z.literal('name'),
  z.literal('-name'),
  z.literal('gotradeAccountNumber'),
  z.literal('-gotradeAccountNumber'),
  z.literal('equityUsd'),
  z.literal('-equityUsd'),
  z.literal('equityIdr'),
  z.literal('-equityIdr'),
]);

const customerComplexOrderByEnum = z.union([
  z.literal('id'),
  z.literal('-id'),
  z.literal('name'),
  z.literal('-name'),
  z.literal('gotradeAccountNumber'),
  z.literal('-gotradeAccountNumber'),
  z.literal('accountStatus'),
  z.literal('-accountStatus'),
  z.literal('phoneNumber'),
  z.literal('-phoneNumber'),
  z.literal('labels'),
  z.literal('-labels'),
  z.literal('status'),
  z.literal('-status'),
  z.literal('statusUpdatedAt'),
  z.literal('-statusUpdatedAt'),
  z.literal('lastCallStartDate'),
  z.literal('-lastCallStartDate'),
  z.literal('lastCallEndDate'),
  z.literal('-lastCallEndDate'),
  z.literal('lastCallStatus'),
  z.literal('-lastCallStatus'),
  z.literal('kycFirstName'),
  z.literal('-kycFirstName'),
  z.literal('kycLastName'),
  z.literal('-kycLastName'),
]);

const searchCustomerQuerySchema = z.object({
  orderBy: customerOrderByEnum.or(z.array(customerOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
  label: z.string().optional(),
  name: z.string().optional(),
  gotradeAccountNumber: z.string().optional(),
});

const searchComplexCustomerQuerySchema = advanceQueryReqSchema(
  customerComplexOrderByEnum,
  z.nativeEnum(CUSTOMER_COLUMN),
);

const netDepositMetricReqSchema = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('weekly_net_deposit_value_usd'),
  z.literal('-weekly_net_deposit_value_usd'),
  z.literal('prev_weekly_net_deposit_value_usd'),
  z.literal('-prev_weekly_net_deposit_value_usd'),
  z.literal('perc_weekly_net_deposit_value_usd_change'),
  z.literal('-perc_weekly_net_deposit_value_usd_change'),
]);
const searchNetDepositMetricReqSchema = z.object({
  orderBy: netDepositMetricReqSchema
    .or(z.array(netDepositMetricReqSchema))
    .optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const queryAggregatedDepositForDailyAggregatedMetricReqSchema = z
  .object({
    fromDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str)),
    toDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str)),
  })
  .refine(
    data => {
      if (data.toDate && data.fromDate) {
        return new Date(data.toDate) >= new Date(data.fromDate);
      }
      return true;
    },
    {
      message: 'toDate must be greater than or equal to fromDate',
      path: ['toDate'],
    },
  );

//net deposits
const dailyNetDepositReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('daily_net_deposit_value_usd'),
  z.literal('-daily_net_deposit_value_usd'),
]);

const queryDailyAggregatedNetDepositReqSchema = advanceQueryReqSchema(
  dailyNetDepositReqSchema,
  z.nativeEnum(DAILY_AGGREGATED_NET_DEPOSIT_COLUMN),
  [DAILY_AGGREGATED_NET_DEPOSIT_COLUMN.DATE_ID],
);

//deposits
const dailyDepositReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('count_daily_deposits'),
  z.literal('-count_daily_deposits'),
  z.literal('daily_deposit_value_usd'),
  z.literal('-daily_deposit_value_usd'),
]);
const queryDailyAggregatedDepositReqSchema = advanceQueryReqSchema(
  dailyDepositReqSchema,
  z.nativeEnum(DAILY_AGGREGATED_DEPOSIT_COLUMN),
  [DAILY_AGGREGATED_DEPOSIT_COLUMN.DATE_ID],
);

// buy trade
const dailyBuyTradeReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('count_daily_buy_trades'),
  z.literal('-count_daily_buy_trades'),
  z.literal('daily_buy_trade_value_usd'),
  z.literal('-daily_buy_trade_value_usd'),
]);
const queryDailyAggregatedBuyTradeReqSchema = advanceQueryReqSchema(
  dailyBuyTradeReqSchema,
  z.nativeEnum(DAILY_AGGREGATED_BUY_TRADE_COLUMN),
  [DAILY_AGGREGATED_BUY_TRADE_COLUMN.DATE_ID],
);

// sell trade
const dailySellTradeReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('count_daily_sell_trades'),
  z.literal('-count_daily_sell_trades'),
  z.literal('daily_sell_trade_value_usd'),
  z.literal('-daily_sell_trade_value_usd'),
]);
const queryDailyAggregatedSellTradeReqSchema = advanceQueryReqSchema(
  dailySellTradeReqSchema,
  z.nativeEnum(DAILY_AGGREGATED_SELL_TRADE_COLUMN),
  [DAILY_AGGREGATED_SELL_TRADE_COLUMN.DATE_ID],
);

const dailyWithdrawalReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('count_daily_withdrawals'),
  z.literal('-count_daily_withdrawals'),
  z.literal('daily_withdrawal_value_usd'),
  z.literal('-daily_withdrawal_value_usd'),
]);
const queryDailyAggregatedWithdrawalReqSchema = advanceQueryReqSchema(
  dailyWithdrawalReqSchema,
  z.nativeEnum(DAILY_AGGREGATED_WITHDRAWAL_COLUMN),
  [DAILY_AGGREGATED_WITHDRAWAL_COLUMN.DATE_ID],
);

const updateStatusReqSchema = z.object({
  status: z.nativeEnum(MAIN_CUSTOMER_STATUS),
});

const updateRemarksReqSchema = z.object({
  remarks: z.array(z.nativeEnum(MAIN_CUSTOMER_REMARK)),
});

const statusReqSchema = z.union([
  z.literal('created_at'),
  z.literal('-created_at'),
]);

const searchStatusReqSchema = z
  .object({
    orderBy: statusReqSchema.or(z.array(statusReqSchema)).optional(),
    fromDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    toDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    limit: z.number().int().min(1).max(100).default(50),
    page: z.number().int().min(1).default(1),
  })
  .refine(
    data => {
      if (data.toDate && data.fromDate) {
        return new Date(data.toDate) >= new Date(data.fromDate);
      }
      return true;
    },
    {
      message: 'toDate must be greater than or equal to fromDate',
      path: ['toDate'],
    },
  );

const updateCallReqSchema = z
  .object({
    call_start_date: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str)),
    call_end_date: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    call_status: z.nativeEnum(CALL_STATUS),
  })
  .refine(
    data => {
      if (data.call_end_date) {
        return data.call_end_date >= data.call_start_date;
      }
      return true;
    },
    {
      message: 'call_end_date must be greater than or equal to call_start_date',
      path: ['call_end_date'],
    },
  );

const callReqSchema = z.union([
  z.literal('call_start_date'),
  z.literal('-call_start_date'),
  z.literal('created_at'),
  z.literal('-created_at'),
]);

const searchCallReqSchema = z
  .object({
    orderBy: callReqSchema.or(z.array(callReqSchema)).optional(),
    fromDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    toDate: z
      .string()
      .datetime({ offset: false })
      .transform(str => new Date(str))
      .optional(),
    limit: z.number().int().min(1).max(100).default(50),
    page: z.number().int().min(1).default(1),
  })
  .refine(
    data => {
      if (data.toDate && data.fromDate) {
        return new Date(data.toDate) >= new Date(data.fromDate);
      }
      return true;
    },
    {
      message: 'toDate must be greater than or equal to fromDate',
      path: ['toDate'],
    },
  );

const searchDailyClientMetricReqSchema = (reqSchema: any) => {
  return z
    .object({
      orderBy: reqSchema.or(z.array(reqSchema)).optional(),
      date: z
        .string()
        .datetime({ offset: false })
        .transform(str => new Date(str))
        .optional(),
      fromDate: z
        .string()
        .datetime({ offset: false })
        .transform(str => new Date(str))
        .optional(),
      toDate: z
        .string()
        .datetime({ offset: false })
        .transform(str => new Date(str))
        .optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
      minCount: z.number().int().min(0).optional(),
      maxCount: z.number().int().min(0).optional(),
      limit: z.number().int().min(1).max(100).default(50),
      page: z.number().int().min(1).default(1),
    })
    .refine(
      data => {
        if (data.toDate && data.fromDate) {
          return new Date(data.toDate) >= new Date(data.fromDate);
        }
        return true;
      },
      {
        message: 'toDate must be greater than or equal to fromDate',
        path: ['toDate'],
      },
    )
    .refine(
      data => {
        if (data.minAmount && data.maxAmount) {
          return data.minAmount <= data.maxAmount;
        }
        return true;
      },
      {
        message: 'maxAmount must be greater than or equal to minAmount',
        path: ['maxAmount'],
      },
    )
    .refine(
      data => {
        if (data.minCount && data.maxCount) {
          return data.minCount <= data.maxCount;
        }
        return true;
      },
      {
        message: 'maxCount must be greater than or equal to minCount',
        path: ['maxCount'],
      },
    );
};

//client deposit
const dailyClientDepositReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('user_id'),
  z.literal('-user_id'),
  z.literal('count_daily_deposits'),
  z.literal('-count_daily_deposits'),
  z.literal('daily_deposit_value_usd'),
  z.literal('-daily_deposit_value_usd'),
]);
const searchDailyClientDepositReqSchema = searchDailyClientMetricReqSchema(
  dailyClientDepositReqSchema,
);
const queryDailyClientDepositReqSchema = advanceQueryReqSchema(
  dailyClientDepositReqSchema,
  z.nativeEnum(DAILY_CLIENT_DEPOSIT_COLUMN),
  [DAILY_CLIENT_DEPOSIT_COLUMN.DATE_ID],
);

//client withdrawal
const dailyClientWithdrawalReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('user_id'),
  z.literal('-user_id'),
  z.literal('count_daily_withdrawals'),
  z.literal('-count_daily_withdrawals'),
  z.literal('daily_withdrawal_value_usd'),
  z.literal('-daily_withdrawal_value_usd'),
]);

const searchDailyClientWithdrawalReqSchema = searchDailyClientMetricReqSchema(
  dailyClientWithdrawalReqSchema,
);
const queryDailyClientWithdrawalReqSchema = advanceQueryReqSchema(
  dailyClientWithdrawalReqSchema,
  z.nativeEnum(DAILY_CLIENT_WITHDRAWAL_COLUMN),
  [DAILY_CLIENT_WITHDRAWAL_COLUMN.DATE_ID],
);

//client buy trade
const dailyClientBuyTradeReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('user_id'),
  z.literal('-user_id'),
  z.literal('count_daily_buy_trades'),
  z.literal('-count_daily_buy_trades'),
  z.literal('daily_buy_trade_value_usd'),
  z.literal('-daily_buy_trade_value_usd'),
]);

const searchDailyClientBuyTradeReqSchema = searchDailyClientMetricReqSchema(
  dailyClientBuyTradeReqSchema,
);
const queryDailyClientBuyTradeReqSchema = advanceQueryReqSchema(
  dailyClientBuyTradeReqSchema,
  z.nativeEnum(DAILY_CLIENT_BUY_TRADE_COLUMN),
  [DAILY_CLIENT_BUY_TRADE_COLUMN.DATE_ID],
);

const dailyClientSellTradeReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('user_id'),
  z.literal('-user_id'),
  z.literal('count_daily_sell_trades'),
  z.literal('-count_daily_sell_trades'),
  z.literal('daily_sell_trade_value_usd'),
  z.literal('-daily_sell_trade_value_usd'),
]);
const searchDailyClientSellTradeReqSchema = searchDailyClientMetricReqSchema(
  dailyClientSellTradeReqSchema,
);
const queryDailyClientSellTradeReqSchema = advanceQueryReqSchema(
  dailyClientSellTradeReqSchema,
  z.nativeEnum(DAILY_CLIENT_SELL_TRADE_COLUMN),
  [DAILY_CLIENT_SELL_TRADE_COLUMN.DATE_ID],
);

const dailyClientNetDepositReqSchema = z.union([
  z.literal('date_id'),
  z.literal('-date_id'),
  z.literal('user_id'),
  z.literal('-user_id'),
  z.literal('daily_net_deposit_value_usd'),
  z.literal('-daily_net_deposit_value_usd'),
]);
const searchDailyClientNetDepositReqSchema = searchDailyClientMetricReqSchema(
  dailyClientNetDepositReqSchema,
);
const queryDailyClientNetDepositReqSchema = advanceQueryReqSchema(
  dailyClientNetDepositReqSchema,
  z.nativeEnum(DAILY_CLIENT_NET_DEPOSIT_COLUMN),
  [DAILY_CLIENT_NET_DEPOSIT_COLUMN.DATE_ID],
);

/* weekly */

const weeklyAggregatedDepositReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('week_id'),
  z.literal('count_weekly_deposits'),
  z.literal('weekly_deposit_value_usd'),
  z.literal('perc_count_weekly_deposits_change'),
  z.literal('perc_weekly_deposit_value_usd_change'),
  z.literal('-week_id'),
  z.literal('-count_weekly_deposits'),
  z.literal('-weekly_deposit_value_usd'),
  z.literal('-perc_count_weekly_deposits_change'),
  z.literal('-perc_weekly_deposit_value_usd_change'),
]);

const queryWeeklyAggregatedDepositReqSchema = advanceQueryReqSchema(
  weeklyAggregatedDepositReqSchema,
  z.nativeEnum(WEEKLY_AGGREGATED_DEPOSIT_COLUMN),
  [WEEKLY_AGGREGATED_DEPOSIT_COLUMN.WEEK_ID],
);

const weeklyAggregatedBuyTradeReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('week_id'),
  z.literal('count_weekly_buy_trades'),
  z.literal('weekly_buy_trade_value_usd'),
  z.literal('perc_count_weekly_buy_trades_change'),
  z.literal('perc_weekly_buy_trade_value_usd_change'),
  z.literal('-week_id'),
  z.literal('-count_weekly_buy_trades'),
  z.literal('-weekly_buy_trade_value_usd'),
  z.literal('-perc_count_weekly_buy_trades_change'),
  z.literal('-perc_weekly_buy_trade_value_usd_change'),
]);

const queryWeeklyAggregatedBuyTradeReqSchema = advanceQueryReqSchema(
  weeklyAggregatedBuyTradeReqSchema,
  z.nativeEnum(WEEKLY_AGGREGATED_BUY_TRADE_COLUMN),
  [WEEKLY_AGGREGATED_BUY_TRADE_COLUMN.WEEK_ID],
);

const weeklyAggregatedSellTradeReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('week_id'),
  z.literal('count_weekly_sell_trades'),
  z.literal('weekly_sell_trade_value_usd'),
  z.literal('perc_count_weekly_sell_trades_change'),
  z.literal('perc_weekly_sell_trade_value_usd_change'),
  z.literal('-week_id'),
  z.literal('-count_weekly_sell_trades'),
  z.literal('-weekly_sell_trade_value_usd'),
  z.literal('-perc_count_weekly_sell_trades_change'),
  z.literal('-perc_weekly_sell_trade_value_usd_change'),
]);

const queryWeeklyAggregatedSellTradeReqSchema = advanceQueryReqSchema(
  weeklyAggregatedSellTradeReqSchema,
  z.nativeEnum(WEEKLY_AGGREGATED_SELL_TRADE_COLUMN),
  [WEEKLY_AGGREGATED_SELL_TRADE_COLUMN.WEEK_ID],
);
const weeklyAggregatedWithdrawalReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('week_id'),
  z.literal('count_weekly_withdrawals'),
  z.literal('weekly_withdrawal_value_usd'),
  z.literal('perc_count_weekly_withdrawals_change'),
  z.literal('perc_weekly_withdrawal_value_usd_change'),
  z.literal('-week_id'),
  z.literal('-count_weekly_withdrawals'),
  z.literal('-weekly_withdrawal_value_usd'),
  z.literal('-perc_count_weekly_withdrawals_change'),
  z.literal('-perc_weekly_withdrawal_value_usd_change'),
]);

const queryWeeklyAggregatedWithdrawalReqSchema = advanceQueryReqSchema(
  weeklyAggregatedWithdrawalReqSchema,
  z.nativeEnum(WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN),
  [WEEKLY_AGGREGATED_WITHDRAWAL_COLUMN.WEEK_ID],
);

const weeklyAggregatedNetDepositReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('week_id'),
  z.literal('weekly_net_deposit_value_usd'),
  z.literal('perc_weekly_net_deposit_value_usd_change'),
  z.literal('-week_id'),
  z.literal('-weekly_net_deposit_value_usd'),
  z.literal('-perc_weekly_net_deposit_value_usd_change'),
]);

const queryWeeklyAggregatedNetDepositReqSchema = advanceQueryReqSchema(
  weeklyAggregatedNetDepositReqSchema,
  z.nativeEnum(WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN),
  [WEEKLY_AGGREGATED_NET_DEPOSIT_COLUMN.WEEK_ID],
);

export {
  searchCustomerQuerySchema,
  searchComplexCustomerQuerySchema,
  searchNetDepositMetricReqSchema,
  updateStatusReqSchema,
  searchStatusReqSchema,
  updateCallReqSchema,
  searchCallReqSchema,
  searchDailyClientDepositReqSchema,
  searchDailyClientBuyTradeReqSchema,
  searchDailyClientNetDepositReqSchema,
  searchDailyClientSellTradeReqSchema,
  searchDailyClientWithdrawalReqSchema,
  updateRemarksReqSchema,
  queryDailyClientDepositReqSchema,
  queryDailyClientBuyTradeReqSchema,
  queryDailyClientSellTradeReqSchema,
  queryDailyClientWithdrawalReqSchema,
  queryDailyClientNetDepositReqSchema,
  queryWeeklyAggregatedBuyTradeReqSchema,
  queryWeeklyAggregatedDepositReqSchema,
  queryWeeklyAggregatedNetDepositReqSchema,
  queryWeeklyAggregatedSellTradeReqSchema,
  queryWeeklyAggregatedWithdrawalReqSchema,
  queryDailyAggregatedBuyTradeReqSchema,
  queryDailyAggregatedDepositReqSchema,
  queryDailyAggregatedNetDepositReqSchema,
  queryDailyAggregatedSellTradeReqSchema,
  queryDailyAggregatedWithdrawalReqSchema,
  queryAggregatedDepositForDailyAggregatedMetricReqSchema,
};
