import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { CustomerEntity as GtiCustomerEntity } from 'src/customers/adapters/database/entities/gti/customer.entity';
import { DailyClientMetricEntity } from 'src/performances/adapters/database/entities/redshift/daily-client-metric.entity';

export class DailyClientMetricSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    // Generate dynamic date range for seeding (e.g., last 30 days)
    const getDateRange = (daysAgo: number) => {
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);
      return date;
    };

    // Make sure it is the same ids as CustomerUserSeeder
    const customerIds = [
      23, 40, 73, 151, 158, 240, 246, 286, 287, 364, 365, 366, 367, 368, 369,
      371, 372, 373, 455, 461, 677, 715, 996, 6159,
    ];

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
    const generateClientMetricDataForUser = (
      userId: string,
      userName: string,
      customerId: number,
      customerName: string,
    ) =>
      Array.from({ length: 30 }).map(
        (_, index) =>
          ({
            date_id: getDateRange(index),
            rm_id: userId,
            user_id: customerId,
            rm_name: userName,
            user_name: customerName,
            count_daily_buy_trades: Math.floor(Math.random() * 200),
            count_daily_deposits: Math.floor(Math.random() * 100),
            count_daily_sell_trades: Math.floor(Math.random() * 150),
            count_daily_withdrawals: Math.floor(Math.random() * 120),
            daily_buy_trade_value_usd: Math.random() * 10000,
            daily_deposit_value_usd: Math.random() * 10000,
            daily_net_deposit_value_usd: Math.random() * 10000,
            daily_sell_trade_value_usd: Math.random() * 10000,
            daily_total_revenue_usd: Math.random() * 10000,
            daily_withdrawal_value_usd: Math.random() * 10000,
            perc_count_daily_buy_trades_change: Math.random() * 10,
            perc_count_daily_deposits_change: Math.random() * 10,
            perc_count_daily_sell_trades_change: Math.random() * 10,
            perc_count_daily_withdrawals_change: Math.random() * 10,
            perc_daily_buy_trade_value_usd_change: Math.random() * 10,
            perc_daily_deposit_value_usd_change: Math.random() * 10,
            perc_daily_net_deposit_value_usd_change: Math.random() * 10,
            perc_daily_sell_trade_value_usd_change: Math.random() * 10,
            perc_daily_total_revenue_usd_change: Math.random() * 10,
            perc_daily_withdrawal_value_usd_change: Math.random() * 10,
            perc_portfolio_value_usd_end_of_day_change: Math.random() * 10,
            perc_total_daily_session_length_second_change: Math.random() * 10,
            portfolio_value_usd_end_of_day: Math.random() * 1000,
            prev_count_daily_buy_trades: Math.floor(Math.random() * 120),
            prev_count_daily_deposits: Math.floor(Math.random() * 120),
            prev_count_daily_sell_trades: Math.floor(Math.random() * 120),
            prev_count_daily_withdrawals: Math.floor(Math.random() * 120),
            prev_daily_buy_trade_value_usd: Math.random() * 10000,
            prev_daily_deposit_value_usd: Math.random() * 10000,
            prev_daily_net_deposit_value_usd: Math.random() * 10000,
            prev_daily_sell_trade_value_usd: Math.random() * 10000,
            prev_daily_total_revenue_usd: Math.random() * 10000,
            prev_daily_withdrawal_value_usd: Math.random() * 10000,
            prev_portfolio_value_usd_end_of_day: Math.random() * 10000,
            prev_total_daily_session_length_second: Math.random() * 60,
            total_daily_session_length_second: Math.random() * 60,
          }) as DailyClientMetricEntity,
      );

    let allClientMetricData: any = [];
    for (const user of users) {
      for (const customer of customerIds) {
        allClientMetricData = [
          ...allClientMetricData,
          ...generateClientMetricDataForUser(
            user[0],
            user[1],
            customer,
            customer.toString(),
          ),
        ];
      }
    }

    for (const data of allClientMetricData) {
      // Check if the record for the rm_date_id already exists
      await em.upsert(DailyClientMetricEntity, data);
    }

    await em.flush();
  }
}
