import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { DailyOutputMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-output-metric.entity';

export class DailyOutputMetricSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    // Generate dynamic date range for seeding (e.g., last 30 days)
    const getDateRange = (daysAgo: number) => {
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return date;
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
            rm_date_id: `${userId}-${
              getDateRange(index).toISOString().split('T')[0]
            }`,
            rm_id: userId,
            rm_name: userName,
            date_id: getDateRange(index),
            total_users_count: Math.floor(Math.random() * 200),
            count_daily_deposits: Math.floor(Math.random() * 100),
            count_daily_withdrawals: Math.floor(Math.random() * 50),
            count_daily_buy_trades: Math.floor(Math.random() * 70),
            count_daily_sell_trades: Math.floor(Math.random() * 60),
            daily_deposit_value_usd: Math.random() * 20000,
            daily_withdrawal_value_usd: Math.random() * 10000,
            daily_buy_trade_value_usd: Math.random() * 15000,
            daily_sell_trade_value_usd: Math.random() * 14000,
            daily_total_revenue_usd: Math.random() * 5000,
            avg_daily_session_length_second: Math.floor(Math.random() * 3600),
            total_churn_users: Math.floor(Math.random() * 10),
            perc_total_churn_users_change: Math.random() * 10,
            daily_net_deposit_value_usd: Math.random() * 100000,
          }) as DailyOutputMetricEntity,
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
      await em.upsert(DailyOutputMetricEntity, data);
    }

    await em.flush();
  }
}
