import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { MonthlyAggregatedMetricEntity } from 'src/performances/adapters/database/entities/redshift/monthly-output-metrics.entity';

export class MonthlyAggregatedMetricSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const getFirstDateOfMonth = (monthAgo: number): Date => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - monthAgo);
      date.setDate(1);
      return new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
      );
    };

    // Make sure it is the same ids as UserSeeder
    const users = [
      ['google-oauth2_11ee-be56-0242ac120001', 'John Doe'],
      ['google-oauth2_11ee-be56-0242ac120002', 'Jane Doe'],
      ['google-oauth2_11ee-be56-0242ac120003', 'Bob Smith'],
      ['google-oauth2_11ee-be56-0242ac120004', 'Alice Johnson'],
      ['google-oauth2_11ee-be56-0242ac120005', 'Charlie Brown'],
      ['google-oauth2_101560765837178793353', 'Albert Suryanto'],
      ['google-oauth2_116374887377198961453', 'Vincentius Randy RM'],
      ['google-oauth2_112154588076539717545', 'Raniadita Khairunnisa'],
    ];

    const generateOutputMetricDataForUser = (
      userId: string,
      userName: string,
    ) =>
      Array.from({ length: 30 }).map(
        (_, index) =>
          ({
            rm_id: userId,
            rm_name: userName,
            month_id: getFirstDateOfMonth(index),
            count_monthly_buy_trades: Math.floor(Math.random() * 200),
            count_monthly_deposits: Math.floor(Math.random() * 100),
            count_monthly_sell_trades: Math.floor(Math.random() * 150),
            count_monthly_withdrawals: Math.floor(Math.random() * 120),
            monthly_buy_trade_value_usd: Math.random() * 10000,
            monthly_deposit_value_usd: Math.random() * 10000,
            monthly_net_deposit_value_usd: Math.random() * 10000,
            monthly_sell_trade_value_usd: Math.random() * 10000,
            monthly_total_revenue_usd: Math.random() * 10000,
            monthly_withdrawal_value_usd: Math.random() * 10000,
            avg_monthly_session_length_second: Math.random() * 10,
            perc_count_monthly_buy_trades_change: Math.floor(
              Math.random() * 10,
            ),
            perc_count_monthly_deposits_change: Math.floor(Math.random() * 10),
            perc_count_monthly_sell_trades_change: Math.floor(
              Math.random() * 10,
            ),
            perc_count_monthly_withdrawals_change: Math.floor(
              Math.random() * 10,
            ),
            perc_monthly_buy_trade_value_usd_change: Math.random() * 10,
            perc_monthly_deposit_value_usd_change: Math.random() * 10,
            perc_monthly_net_deposit_value_usd_change: Math.random() * 10,
            perc_monthly_sell_trade_value_usd_change: Math.random() * 10,
            perc_monthly_total_revenue_usd_change: Math.random() * 10,
            perc_monthly_withdrawal_value_usd_change: Math.random() * 10,
            perc_portfolio_value_usd_end_of_month_change: Math.random() * 10,
            perc_avg_monthly_session_length_second_change: Math.random() * 10,
            perc_total_churn_users_change: Math.floor(Math.random() * 10),
            portfolio_value_usd_end_of_month: Math.random() * 1000,
            prev_count_monthly_buy_trades: Math.floor(Math.random() * 120),
            prev_count_monthly_deposits: Math.floor(Math.random() * 120),
            prev_count_monthly_sell_trades: Math.floor(Math.random() * 120),
            prev_count_monthly_withdrawals: Math.floor(Math.random() * 120),
            prev_monthly_buy_trade_value_usd: Math.random() * 10000,
            prev_monthly_deposit_value_usd: Math.random() * 10000,
            prev_monthly_net_deposit_value_usd: Math.random() * 10000,
            prev_monthly_sell_trade_value_usd: Math.random() * 10000,
            prev_monthly_total_revenue_usd: Math.random() * 10000,
            prev_monthly_withdrawal_value_usd: Math.random() * 10000,
            prev_avg_monthly_session_length_second: Math.random() * 10,
            prev_portfolio_value_usd_end_of_month: Math.random() * 10000,
            prev_total_churn_users: Math.floor(Math.random() * 1000),
            total_churn_users: Math.floor(Math.random() * 1000),
            total_users_count: Math.floor(Math.random() * 1000),
          }) as MonthlyAggregatedMetricEntity,
      );

    let allOutputMetricData: any = [];
    for (const user of users) {
      allOutputMetricData = [
        ...allOutputMetricData,
        ...generateOutputMetricDataForUser(user[0], user[1]),
      ];
    }

    for (const data of allOutputMetricData) {
      // Check if the record for the rm_date_id already exists
      await em.upsert(MonthlyAggregatedMetricEntity, data);
    }

    await em.flush();
  }
}
