import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { CustomerCallPriorityEntity } from 'src/customer-call-priority/adapters/database/entities/main/customer-call-priority.entity';

export class CustomerCallPrioritySeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const customerCallPriorData = [
      {
        id: 1,
        userId: 107,
        createdAt: new Date('2024-04-09T08:42:48.530741Z'),
        updatedAt: new Date('2024-04-09T08:42:48.530745Z'),
        deletedAt: null,
        userName: 'User5846',
        phoneNumber: '+62 75011086',
        rmId: 'google-oauth2_108174938165334465162',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 174.0, Number of days of Cash above 5% of portfolio: 249.0',
      },
      {
        id: 2,
        userId: 611,
        createdAt: new Date('2024-04-09T08:41:30.060912Z'),
        updatedAt: new Date('2024-04-09T08:41:30.060916Z'),
        deletedAt: null,
        userName: 'User4820',
        phoneNumber: '+62 26553412',
        rmId: 'google-oauth2_108174938165334465162',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 21353634421175000,
        callCategory: 'portfolio_value_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-portfolio_value_score',
        remarks:
          'Net deposit amount is: 553.9799999999996, Portfolio value amount is: 539.89',
      },
      {
        id: 3,
        userId: 1077,
        createdAt: new Date('2024-04-09T08:41:07.768874Z'),
        updatedAt: new Date('2024-04-09T08:41:07.76894Z'),
        deletedAt: null,
        userName: 'User9183',
        phoneNumber: '+62 58090484',
        rmId: 'google-oauth2_108174938165334465162',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'withdrawal_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-withdrawal_score',
        remarks:
          'User Withdraws, Number of days of no Deposit: 38.0, Number of days of Cash above 5% of portfolio: 45.0',
      },
      {
        id: 4,
        userId: 1384,
        createdAt: new Date('2024-04-09T08:42:10.208479Z'),
        updatedAt: new Date('2024-04-09T08:42:10.208483Z'),
        deletedAt: null,
        userName: 'User4199',
        phoneNumber: '+62 84777972',
        rmId: 'google-oauth2_113989004284960621932',
        dateId: '2024-03-10',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 4671313118073010,
        callCategory: 'portfolio_value_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-portfolio_value_score',
        remarks: 'Net deposit amount is: 5.96, Portfolio value amount is: 7.18',
      },
      {
        id: 5,
        userId: 1649,
        createdAt: new Date('2024-04-09T08:41:50.930436Z'),
        updatedAt: new Date('2024-04-09T08:41:50.930438Z'),
        deletedAt: null,
        userName: 'User4803',
        phoneNumber: '+62 84602256',
        rmId: 'google-oauth2_102421181246814502489',
        dateId: '2024-03-10',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 1829393975120160,
        callCategory: 'portfolio_value_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-portfolio_value_score',
        remarks:
          'Number of days of no Deposit: 37.0, Number of days of Inactivity: 37.0, Net deposit amount is: 452.51, Portfolio value amount is: 639.15',
      },
      {
        id: 6,
        userId: 1718,
        createdAt: new Date('2024-04-09T08:42:54.785376Z'),
        updatedAt: new Date('2024-04-09T08:42:54.78538Z'),
        deletedAt: null,
        userName: 'User4867',
        phoneNumber: '+62 19388754',
        rmId: 'google-oauth2_101411790109675945862',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 731.0, Number of days of Inactivity: 71.0, Net deposit amount is: 765.5400000000001, Portfolio value amount is: 0.0',
      },
      {
        id: 7,
        userId: 1795,
        createdAt: new Date('2024-04-09T08:42:54.304662Z'),
        updatedAt: new Date('2024-04-09T08:42:54.304671Z'),
        deletedAt: null,
        userName: 'User8794',
        phoneNumber: '+62 75265649',
        rmId: 'google-oauth2_108174938165334465162',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 235.0, Net deposit amount is: -188.75, Portfolio value amount is: 0.0',
      },
      {
        id: 8,
        userId: 1803,
        createdAt: new Date('2024-04-09T08:42:53.765821Z'),
        updatedAt: new Date('2024-04-09T08:42:53.765826Z'),
        deletedAt: null,
        userName: 'User2126',
        phoneNumber: '+62 12725980',
        rmId: 'google-oauth2_108174938165334465162',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 165.0, Number of days of Inactivity: 53.0, Net deposit amount is: -61.559999999999945, Portfolio value amount is: 0.0',
      },
      {
        id: 9,
        userId: 1833,
        createdAt: new Date('2024-04-09T08:42:52.247146Z'),
        updatedAt: new Date('2024-04-09T08:42:52.247152Z'),
        deletedAt: null,
        userName: 'User1297',
        phoneNumber: '+62 30159213',
        rmId: 'google-oauth2_101411790109675945862',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 296.0, Number of days of Cash above 5% of portfolio: 81.0',
      },
      {
        id: 10,
        userId: 1836,
        createdAt: new Date('2024-04-09T08:42:51.663129Z'),
        updatedAt: new Date('2024-04-09T08:42:51.663133Z'),
        deletedAt: null,
        userName: 'User7798',
        phoneNumber: '+62 38199653',
        rmId: 'google-oauth2_101411790109675945862',
        dateId: '2024-04-07',
        s3Path:
          'call_prioritisation/priority_team/priority_team_call_prioritisation_2024-04-09',
        score: 10,
        callCategory: 'no_deposits_for_past_x_days_score',
        callUrgency: 'URGENT',
        callUrgencyCategory: 'URGENT-no_deposits_for_past_x_days_score',
        remarks:
          'Number of days of no Deposit: 434.0, Number of days of Inactivity: 155.0, Net deposit amount is: -6.819999999999709, Portfolio value amount is: 0.0',
      },
    ];

    for (const data of customerCallPriorData) {
      await em.upsert(CustomerCallPriorityEntity, data);
    }

    await em.flush();
  }
}
