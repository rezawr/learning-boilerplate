import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { CustomerEntity as GtiCustomerEntity } from 'src/customers/adapters/database/entities/gti/customer.entity';
import { LabelEntity } from 'src/customers/adapters/database/entities/gti/label.entity';

export class LabelSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const labelsData = [
      {
        id: 15,
        code: 'GABG-1',
        name: 'Growth A/B Group 1',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:31',
        updated_at: '2022-09-01 06:54:31',
      },
      {
        id: 16,
        code: 'GABG-2',
        name: 'Growth A/B Group 2',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:31',
        updated_at: '2022-09-01 06:54:31',
      },
      {
        id: 17,
        code: 'GABG-3',
        name: 'Growth A/B Group 3',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:31',
        updated_at: '2022-09-01 06:54:31',
      },
      {
        id: 18,
        code: 'GABG-4',
        name: 'Growth A/B Group 4',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:31',
        updated_at: '2022-09-01 06:54:31',
      },
      {
        id: 19,
        code: 'GABG-5',
        name: 'Growth A/B Group 5',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:31',
        updated_at: '2022-09-01 06:54:31',
      },
      {
        id: 20,
        code: 'GABG-6',
        name: 'Growth A/B Group 6',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:32',
        updated_at: '2022-09-01 06:54:32',
      },
      {
        id: 21,
        code: 'GABG-7',
        name: 'Growth A/B Group 7',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:32',
        updated_at: '2022-09-01 06:54:32',
      },
      {
        id: 22,
        code: 'GABG-8',
        name: 'Growth A/B Group 8',
        description: 'Used for A/B test',
        created_at: '2022-09-01 07:39:51',
        updated_at: '2022-09-01 07:39:51',
      },
      {
        id: 23,
        code: 'GABG-9',
        name: 'Growth A/B Group 9',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:32',
        updated_at: '2022-09-01 06:54:32',
      },
      {
        id: 24,
        code: 'GABG-10',
        name: 'Growth A/B Group 10',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:32',
        updated_at: '2022-09-01 06:54:32',
      },
      {
        id: 25,
        code: 'GABG-11',
        name: 'Growth A/B Group 11',
        description: 'Used for A/B test',
        created_at: '2022-09-01 06:54:32',
        updated_at: '2022-09-01 06:54:32',
      },
      {
        id: 26,
        code: 'GABG-12',
        name: 'Growth A/B Group 12',
        description: 'Used for A/B test',
        created_at: '2022-09-01 07:39:55',
        updated_at: '2022-09-01 07:39:55',
      },
      {
        id: 1001,
        code: 'TPRES',
        name: 'Freemium Tier Prestige',
        description: 'Tier for users who have at least $7k AUM',
        created_at: '2023-06-12 11:00:13',
        updated_at: '2023-06-12 11:00:13',
      },
    ];

    for (const labelData of labelsData) {
      await em.upsert(LabelEntity, labelData);
    }
    await em.flush();

    const pivotTableData = [
      {
        id: 15,
        user_id: 5,
      },
      {
        id: 16,
        user_id: 151,
      },
      {
        id: 16,
        user_id: 286,
      },
      {
        id: 16,
        user_id: 287,
      },
      {
        id: 16,
        user_id: 371,
      },
      {
        id: 18,
        user_id: 23,
      },
      {
        id: 18,
        user_id: 24,
      },
      {
        id: 18,
        user_id: 51,
      },
      {
        id: 18,
        user_id: 677,
      },
      {
        id: 19,
        user_id: 364,
      },
      {
        id: 19,
        user_id: 455,
      },
      {
        id: 19,
        user_id: 6159,
      },
      {
        id: 20,
        user_id: 246,
      },
      {
        id: 20,
        user_id: 366,
      },
      {
        id: 21,
        user_id: 40,
      },
      {
        id: 21,
        user_id: 461,
      },
      {
        id: 22,
        user_id: 240,
      },
      {
        id: 22,
        user_id: 13,
      },
      {
        id: 22,
        user_id: 367,
      },
      {
        id: 23,
        user_id: 368,
      },
      {
        id: 23,
        user_id: 373,
      },
      {
        id: 23,
        user_id: 996,
      },
      {
        id: 24,
        user_id: 158,
      },
      {
        id: 24,
        user_id: 372,
      },
      {
        id: 25,
        user_id: 73,
      },
      {
        id: 25,
        user_id: 365,
      },
      {
        id: 25,
        user_id: 369,
      },
      {
        id: 26,
        user_id: 715,
      },
      {
        id: 1001,
        user_id: 23,
      },
      {
        id: 1001,
        user_id: 40,
      },
      {
        id: 1001,
        user_id: 73,
      },
      {
        id: 1001,
        user_id: 151,
      },
      {
        id: 1001,
        user_id: 158,
      },
      {
        id: 1001,
        user_id: 240,
      },
      {
        id: 1001,
        user_id: 246,
      },
      {
        id: 1001,
        user_id: 286,
      },
      {
        id: 1001,
        user_id: 287,
      },
      {
        id: 1001,
        user_id: 364,
      },
      {
        id: 1001,
        user_id: 365,
      },
      {
        id: 1001,
        user_id: 366,
      },
      {
        id: 1001,
        user_id: 367,
      },
      {
        id: 1001,
        user_id: 368,
      },
      {
        id: 1001,
        user_id: 369,
      },
      {
        id: 1001,
        user_id: 371,
      },
      {
        id: 1001,
        user_id: 372,
      },
      {
        id: 1001,
        user_id: 373,
      },
      {
        id: 1001,
        user_id: 455,
      },
      {
        id: 1001,
        user_id: 461,
      },
      {
        id: 1001,
        user_id: 677,
      },
      {
        id: 1001,
        user_id: 715,
      },
      {
        id: 1001,
        user_id: 996,
      },
      {
        id: 1001,
        user_id: 6159,
      },
    ];

    for (const data of pivotTableData) {
      const label = await em.findOne(LabelEntity, { id: data.id });
      const customer = await em.findOne(GtiCustomerEntity, {
        id: data.user_id,
      });

      if (label && customer) {
        // Use native SQL query for upsert
        await em
          .getConnection()
          .execute(
            'INSERT INTO label_user (label_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE label_id = ?, user_id = ?',
            [label.id, customer.id, label.id, customer.id],
          );
      }
    }
  }
}
