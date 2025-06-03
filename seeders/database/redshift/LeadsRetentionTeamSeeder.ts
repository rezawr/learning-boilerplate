import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { LeadsRetentionTeamEntity } from 'src/customers/adapters/database/entities/redshift/leads-retention-team.entity';

export class LeadsRetentionTeamSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const data = [];
    let customerIds = [371, 372, 373, 455, 461];

    for (const customerId of customerIds) {
      const leads_grouping =
        Math.random() < 0.5
          ? '1) Only Made First Deposit'
          : '2) Made Second Deposit';
      data.push({
        user_id: customerId,
        assigned_rm_name: 'Albert Suryanto',
        assignment_grouping: 1,
        assignment_date: new Date(),
        first_deposit_date: new Date(),
        first_deposit_value_usd: Math.floor(Math.random() * 100),
        second_deposit_date: new Date(),
        cum_deposit_value_usd_after_second_deposit: Math.floor(
          Math.random() * 1000,
        ),
        leads_grouping: leads_grouping,
        last_deposit_date: new Date(),
        cum_deposit_value_usd_after_last_deposit: Math.floor(
          Math.random() * 1000,
        ),
        number_of_deposit_days: Math.floor(Math.random() * 10),
      });
    }

    customerIds = [677, 715, 996, 6159];
    for (const customerId of customerIds) {
      const leads_grouping =
        Math.random() < 0.5
          ? '1) Only Made First Deposit'
          : '2) Made Second Deposit';
      data.push({
        user_id: customerId,
        assigned_rm_name: 'Vincentius Randy RM',
        assignment_grouping: 2,
        assignment_date: new Date(),
        first_deposit_date: new Date(),
        first_deposit_value_usd: Math.floor(Math.random() * 100),
        second_deposit_date: new Date(),
        cum_deposit_value_usd_after_second_deposit: Math.floor(
          Math.random() * 1000,
        ),
        leads_grouping: leads_grouping,
        last_deposit_date: new Date(),
        cum_deposit_value_usd_after_last_deposit: Math.floor(
          Math.random() * 1000,
        ),
        number_of_deposit_days: Math.floor(Math.random() * 10),
      });
    }

    for (const datum of data) {
      await em.upsert(LeadsRetentionTeamEntity, datum);
    }

    await em.flush();
  }
}
