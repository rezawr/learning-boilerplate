import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { WeeklyOutputMetricEntity } from '../../../src/performances/adapters/database/entities/redshift/weekly-output-metric.entity';

export class WeeklyOutputMetricSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const getFirstDateOfWeekForMonday = (weeksAgo: number): Date => {
      const date = new Date();
      date.setDate(date.getDate() - weeksAgo * 7); // 7 days in a week
      let result = new Date(date);
      let day = date.getDay() || 7; // Get the current day, convert Sunday from 0 to 7
      if (day !== 1) {
        result.setDate(date.getDate() - day + 1); // Adjust to the previous Monday
      }
      return new Date(
        Date.UTC(result.getFullYear(), result.getMonth(), result.getDate()),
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
      Array.from({ length: 30 }).map((_, index) => ({
        rm_id: userId,
        rm_name: userName,
        week_id: getFirstDateOfWeekForMonday(index),
        total_users_count: Math.floor(Math.random() * 200),
        count_weekly_deposits: Math.floor(Math.random() * 100),
        prev_count_weekly_deposits: Math.floor(Math.random() * 100),
        perc_count_weekly_deposits_change: Math.random() * 100,
        weekly_deposit_value_usd: Math.random() * 20000,
        prev_weekly_deposit_value_usd: Math.random() * 20000,
        perc_weekly_deposit_value_usd_change: Math.random() * 100,
        count_weekly_withdrawals: Math.floor(Math.random() * 100),
        prev_count_weekly_withdrawals: Math.floor(Math.random() * 100),
        perc_count_weekly_withdrawals_change: Math.random() * 100,
        weekly_withdrawal_value_usd: Math.random() * 20000,
        prev_weekly_withdrawal_value_usd: Math.random() * 20000,
        perc_weekly_withdrawal_value_usd_change: Math.random() * 100,
        count_weekly_buy_trades: Math.floor(Math.random() * 100),
        prev_count_weekly_buy_trades: Math.floor(Math.random() * 100),
        perc_count_weekly_buy_trades_change: Math.random() * 100,
        weekly_buy_trade_value_usd: Math.random() * 20000,
        prev_weekly_buy_trade_value_usd: Math.random() * 20000,
        perc_weekly_buy_trade_value_usd_change: Math.random() * 100,
        count_weekly_sell_trades: Math.floor(Math.random() * 100),
        prev_count_weekly_sell_trades: Math.floor(Math.random() * 100),
        perc_count_weekly_sell_trades_change: Math.random() * 100,
        weekly_sell_trade_value_usd: Math.random() * 20000,
        prev_weekly_sell_trade_value_usd: Math.random() * 20000,
        perc_weekly_sell_trade_value_usd_change: Math.random() * 100,
        weekly_total_revenue_usd: Math.random() * 1000000000,
        prev_weekly_total_revenue_usd: Math.random() * 1000000000,
        perc_weekly_total_revenue_usd_change: Math.random() * 100,
        avg_weekly_session_length_second: Math.floor(Math.random() * 3600),
        prev_avg_weekly_session_length_second: Math.floor(Math.random() * 1800),
        perc_avg_weekly_session_length_second_change: Math.random() * 100,
        total_churn_users: Math.floor(Math.random() * 10),
        prev_total_churn_users: Math.floor(Math.random() * 10),
        perc_total_churn_users_change: Math.random() * 10,
        portfolio_value_usd_end_of_week: Math.random() * 1000000,
        prev_portfolio_value_usd_end_of_week: Math.random() * 1000000,
        perc_portfolio_value_usd_end_of_week_change: Math.random() * 100,
        weekly_net_deposit_value_usd: Math.random() * 20000,
        prev_weekly_net_deposit_value_usd: Math.random() * 20000,
        perc_weekly_net_deposit_value_usd_change: Math.random() * 100,
      }));

    let allOutputMetricData: any = [];
    for (const user of users) {
      allOutputMetricData = [
        ...allOutputMetricData,
        ...generateOutputMetricDataForUser(user[0], user[1]),
      ];
    }

    for (const data of allOutputMetricData) {
      // Check if the record for the rm_date_id already exists
      await em.upsert(WeeklyOutputMetricEntity, data);
    }

    await em.flush();
  }
}
