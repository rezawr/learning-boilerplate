import { z } from 'zod';
import { CustomerRmAssignmentDataReq } from './manager.req';
import { advanceQueryReqSchema } from 'src/common/common.zod';
import {
  MONTHLY_AGGREGATED_BUY_TRADE_COLUMN,
  MONTHLY_AGGREGATED_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN,
  MONTHLY_AGGREGATED_SELL_TRADE_COLUMN,
  MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN,
} from 'src/performances/domain/models/output-metric-performance.model';

const depositOrderByEnum = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('count_weekly_deposits'),
  z.literal('-count_weekly_deposits'),
  z.literal('prev_count_weekly_deposits'),
  z.literal('-prev_count_weekly_deposits'),
  z.literal('perc_count_weekly_deposits_change'),
  z.literal('-perc_count_weekly_deposits_change'),
  z.literal('weekly_deposit_value_usd'),
  z.literal('-weekly_deposit_value_usd'),
  z.literal('prev_weekly_deposit_value_usd'),
  z.literal('-prev_weekly_deposit_value_usd'),
  z.literal('perc_weekly_deposit_value_usd_change'),
  z.literal('-perc_weekly_deposit_value_usd_change'),
]);

const searchDepositMetricReqSchema = z.object({
  orderBy: depositOrderByEnum.or(z.array(depositOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const withdrawalOrderByEnum = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('count_weekly_withdrawals'),
  z.literal('-count_weekly_withdrawals'),
  z.literal('prev_count_weekly_withdrawals'),
  z.literal('-prev_count_weekly_withdrawals'),
  z.literal('perc_count_weekly_withdrawals_change'),
  z.literal('-perc_count_weekly_withdrawals_change'),
  z.literal('weekly_withdrawal_value_usd'),
  z.literal('-weekly_withdrawal_value_usd'),
  z.literal('prev_weekly_withdrawal_value_usd'),
  z.literal('-prev_weekly_withdrawal_value_usd'),
  z.literal('perc_weekly_withdrawal_value_usd_change'),
  z.literal('-perc_weekly_withdrawal_value_usd_change'),
]);

const searchWithdrawalMetricReqSchema = z.object({
  orderBy: withdrawalOrderByEnum.or(z.array(withdrawalOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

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

const buyTradeOrderByEnum = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('count_weekly_buy_trades'),
  z.literal('-count_weekly_buy_trades'),
  z.literal('prev_count_weekly_buy_trades'),
  z.literal('-prev_count_weekly_buy_trades'),
  z.literal('perc_count_weekly_buy_trades_change'),
  z.literal('-perc_count_weekly_buy_trades_change'),
  z.literal('weekly_buy_trade_value_usd'),
  z.literal('-weekly_buy_trade_value_usd'),
  z.literal('prev_weekly_buy_trade_value_usd'),
  z.literal('-prev_weekly_buy_trade_value_usd'),
  z.literal('perc_weekly_buy_trade_value_usd_change'),
  z.literal('-perc_weekly_buy_trade_value_usd_change'),
]);

const searchBuyTradeMetricReqSchema = z.object({
  orderBy: buyTradeOrderByEnum.or(z.array(buyTradeOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const sellTradeOrderByEnum = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('count_weekly_sell_trades'),
  z.literal('-count_weekly_sell_trades'),
  z.literal('prev_count_weekly_sell_trades'),
  z.literal('-prev_count_weekly_sell_trades'),
  z.literal('perc_count_weekly_sell_trades_change'),
  z.literal('-perc_count_weekly_sell_trades_change'),
  z.literal('weekly_sell_trade_value_usd'),
  z.literal('-weekly_sell_trade_value_usd'),
  z.literal('prev_weekly_sell_trade_value_usd'),
  z.literal('-prev_weekly_sell_trade_value_usd'),
  z.literal('perc_weekly_sell_trade_value_usd_change'),
  z.literal('-perc_weekly_sell_trade_value_usd_change'),
]);

const searchSellTradeMetricReqSchema = z.object({
  orderBy: sellTradeOrderByEnum.or(z.array(sellTradeOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const portfolioMetricReqSchema = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('portfolio_value_usd_end_of_week'),
  z.literal('-portfolio_value_usd_end_of_week'),
  z.literal('prev_portfolio_value_usd_end_of_week'),
  z.literal('-prev_portfolio_value_usd_end_of_week'),
  z.literal('perc_portfolio_value_usd_end_of_week_change'),
  z.literal('-perc_portfolio_value_usd_end_of_week_change'),
]);

const searchPortfolioMetricReqSchema = z.object({
  orderBy: portfolioMetricReqSchema
    .or(z.array(portfolioMetricReqSchema))
    .optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const revenueOrderByEnum = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('weekly_total_revenue_usd'),
  z.literal('-weekly_total_revenue_usd'),
  z.literal('prev_weekly_total_revenue_usd'),
  z.literal('-prev_weekly_total_revenue_usd'),
  z.literal('perc_weekly_total_revenue_usd_change'),
  z.literal('-perc_weekly_total_revenue_usd_change'),
]);

const searchRevenueMetricReqSchema = z.object({
  orderBy: revenueOrderByEnum.or(z.array(revenueOrderByEnum)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const churnMetricReqSchema = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('total_churn_users'),
  z.literal('-total_churn_users'),
  z.literal('prev_total_churn_users'),
  z.literal('-prev_total_churn_users'),
  z.literal('perc_total_churn_users_change'),
  z.literal('-perc_total_churn_users_change'),
]);

const searchChurnMetricReqSchema = z.object({
  orderBy: churnMetricReqSchema.or(z.array(churnMetricReqSchema)).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});
const customerUserHistoryReqSchema = z.union([
  z.literal('user'),
  z.literal('-user'),
  z.literal('customer_id'),
  z.literal('-customer_id'),
  z.literal('assignment_modified_at'),
  z.literal('-assignment_modified_at'),
  z.literal('is_assigned'),
  z.literal('-is_assigned'),
]);

const searchCustomerUserHistoryReqSchema = z.object({
  orderBy: customerUserHistoryReqSchema
    .or(z.array(customerUserHistoryReqSchema))
    .optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const customerSessionMetricReqSchema = z.union([
  z.literal('week_id'),
  z.literal('-week_id'),
  z.literal('avg_weekly_session_length_second'),
  z.literal('-avg_weekly_session_length_second'),
  z.literal('prev_avg_weekly_session_length_second'),
  z.literal('-prev_avg_weekly_session_length_second'),
  z.literal('perc_avg_weekly_session_length_second_change'),
  z.literal('-perc_avg_weekly_session_length_second_change'),
]);

const searchCustomerSessionMetricReqSchema = z.object({
  orderBy: customerSessionMetricReqSchema
    .or(z.array(customerSessionMetricReqSchema))
    .optional(),
  limit: z.number().int().min(1).max(100).default(50),
  skip: z.number().int().min(0).default(1),
});

const inviteUserReqSchema = z.object({
  email: z.string().email(),
});

const createAndInviteUserReqSchema = z.object({
  email: z.string().email(),
  role_id: z.string().min(1).max(256),
});

const rmAssignmentSchema = z.object({
  rm_id: z.string().min(1),
  client_id: z.string().min(1),
  rm_name: z.string().min(1).optional(),
});

//monthly output deposit
const monthlyAggregatedDepositReqSchema = z.union([
  z.literal('month_id'),
  z.literal('-month_id'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('perc_monthly_deposit_value_usd_change'),
  z.literal('-perc_monthly_deposit_value_usd_change'),
  z.literal('perc_count_monthly_deposits_change'),
  z.literal('-perc_count_monthly_deposits_change'),
  z.literal('count_monthly_deposits'),
  z.literal('-count_monthly_deposits'),
  z.literal('monthly_deposit_value_usd'),
  z.literal('-monthly_deposit_value_usd'),
]);
const queryMonthlyAggregatedDepositReqSchema = advanceQueryReqSchema(
  monthlyAggregatedDepositReqSchema,
  z.nativeEnum(MONTHLY_AGGREGATED_DEPOSIT_COLUMN),
  [MONTHLY_AGGREGATED_DEPOSIT_COLUMN.MONTH_ID],
);
//monthly output buy trades
const monthlyAggregatedBuyTradeReqSchema = z.union([
  z.literal('month_id'),
  z.literal('-month_id'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('perc_monthly_buy_trade_value_usd_change'),
  z.literal('-perc_monthly_buy_trade_value_usd_change'),
  z.literal('perc_count_monthly_buy_trades_change'),
  z.literal('-perc_count_monthly_buy_trades_change'),
  z.literal('count_monthly_buy_trades'),
  z.literal('-count_monthly_buy_trades'),
  z.literal('monthly_buy_trade_value_usd'),
  z.literal('-monthly_buy_trade_value_usd'),
]);
const queryMonthlyAggregatedBuyTradeReqSchema = advanceQueryReqSchema(
  monthlyAggregatedBuyTradeReqSchema,
  z.nativeEnum(MONTHLY_AGGREGATED_BUY_TRADE_COLUMN),
  [MONTHLY_AGGREGATED_BUY_TRADE_COLUMN.MONTH_ID],
);
//monthly output sell trades
const monthlyAggregatedSellTradeReqSchema = z.union([
  z.literal('month_id'),
  z.literal('-month_id'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('perc_monthly_sell_trade_value_usd_change'),
  z.literal('-perc_monthly_sell_trade_value_usd_change'),
  z.literal('perc_count_monthly_sell_trades_change'),
  z.literal('-perc_count_monthly_sell_trades_change'),
  z.literal('count_monthly_sell_trades'),
  z.literal('-count_monthly_sell_trades'),
  z.literal('monthly_sell_trade_value_usd'),
  z.literal('-monthly_sell_trade_value_usd'),
]);
const queryMonthlyAggregatedSellTradeReqSchema = advanceQueryReqSchema(
  monthlyAggregatedSellTradeReqSchema,
  z.nativeEnum(MONTHLY_AGGREGATED_SELL_TRADE_COLUMN),
  [MONTHLY_AGGREGATED_SELL_TRADE_COLUMN.MONTH_ID],
);
//monthly output withdrawal
const monthlyAggregatedWithdrawalReqSchema = z.union([
  z.literal('month_id'),
  z.literal('-month_id'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('perc_monthly_withdrawal_value_usd_change'),
  z.literal('-perc_monthly_withdrawal_value_usd_change'),
  z.literal('perc_count_monthly_withdrawals_change'),
  z.literal('-perc_count_monthly_withdrawals_change'),
  z.literal('count_monthly_withdrawals'),
  z.literal('-count_monthly_withdrawals'),
  z.literal('monthly_withdrawal_value_usd'),
  z.literal('-monthly_withdrawal_value_usd'),
]);
const queryMonthlyAggregatedWithdrawalReqSchema = advanceQueryReqSchema(
  monthlyAggregatedWithdrawalReqSchema,
  z.nativeEnum(MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN),
  [MONTHLY_AGGREGATED_WITHDRAWAL_COLUMN.MONTH_ID],
);
//monthly output net deposits
const monthlyAggregatedNetDepositReqSchema = z.union([
  z.literal('month_id'),
  z.literal('-month_id'),
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('perc_monthly_net_deposit_value_usd_change'),
  z.literal('-perc_monthly_net_deposit_value_usd_change'),
  z.literal('monthly_net_deposit_value_usd'),
  z.literal('-monthly_net_deposit_value_usd'),
]);
const queryMonthlyAggregatedNetDepositReqSchema = advanceQueryReqSchema(
  monthlyAggregatedNetDepositReqSchema,
  z.nativeEnum(MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN),
  [MONTHLY_AGGREGATED_NET_DEPOSIT_COLUMN.MONTH_ID],
);
const rmsNoteReqSchema = z.union([
  z.literal('rm_id'),
  z.literal('-rm_id'),
  z.literal('rm_name'),
  z.literal('-rm_name'),
  z.literal('customerId'),
  z.literal('-customerId'),
  z.literal('customerName'),
  z.literal('-customerName'),
  z.literal('createdAt'),
  z.literal('-createdAt'),
]);

const searchRmsNoteReqSchema = z
  .object({
    orderBy: rmsNoteReqSchema.or(z.array(rmsNoteReqSchema)).optional(),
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
    rmId: z.string().min(1).optional(),
    rmName: z.string().min(1).optional(),
    customerId: z.number().int().min(1).optional(),
    customerName: z.string().min(1).optional(),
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

const callLogsStatisticsQueryReqSchema = z
  .object({
    orderBy: z.string().optional(),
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

function validateCustomerRmAssignmentData(
  data: any,
): CustomerRmAssignmentDataReq[] {
  if (!data) throw new Error('No data found');

  const validData: CustomerRmAssignmentDataReq[] = [];

  for (const datum of data) {
    try {
      validData.push(rmAssignmentSchema.parse(datum));
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(
          `CSV validation failed ${JSON.stringify(datum)}. Error: ${error}}`,
        );
      } else {
        throw error;
      }
    }
  }

  return validData;
}

export {
  validateCustomerRmAssignmentData,
  createAndInviteUserReqSchema,
  inviteUserReqSchema,
  searchDepositMetricReqSchema,
  searchWithdrawalMetricReqSchema,
  searchNetDepositMetricReqSchema,
  searchBuyTradeMetricReqSchema,
  searchSellTradeMetricReqSchema,
  searchPortfolioMetricReqSchema,
  searchRevenueMetricReqSchema,
  searchChurnMetricReqSchema,
  searchCustomerSessionMetricReqSchema,
  searchCustomerUserHistoryReqSchema,
  rmAssignmentSchema,
  searchRmsNoteReqSchema,
  queryMonthlyAggregatedBuyTradeReqSchema,
  queryMonthlyAggregatedDepositReqSchema,
  queryMonthlyAggregatedNetDepositReqSchema,
  queryMonthlyAggregatedSellTradeReqSchema,
  queryMonthlyAggregatedWithdrawalReqSchema,
  callLogsStatisticsQueryReqSchema,
};
