import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { LeadsPriorityTeamEntity } from 'src/customers/adapters/database/entities/redshift/leads-priority-team.entity';

export class LeadsPriorityTeamSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const data = [];
    let customerIds = [23, 40, 73, 151, 158, 240, 246, 286, 287];

    for (const customerId of customerIds) {
      data.push({
        user_id: customerId,
        assigned_rm_name: 'Albert Suryanto',
        assignment_grouping: 1,
        assignment_date: new Date(),
        first_1k_deposit_date: new Date(),
        last_deposit_date: new Date(),
        cum_deposit_value_usd_after_last_deposit: Math.floor(
          Math.random() * 1000,
        ),
        number_of_deposit_days: Math.floor(Math.random() * 10),
        portfolio_value_usd: Math.floor(Math.random() * 10000),
      });
    }

    customerIds = [364, 365, 366, 367, 368, 369];
    for (const customerId of customerIds) {
      data.push({
        user_id: customerId,
        assigned_rm_name: 'Vincentius Randy RM',
        assignment_grouping: 2,
        assignment_date: new Date(),
        first_1k_deposit_date: new Date(),
        last_deposit_date: new Date(),
        cum_deposit_value_usd_after_last_deposit: Math.floor(
          Math.random() * 1000,
        ),
        number_of_deposit_days: Math.floor(Math.random() * 10),
        portfolio_value_usd: Math.floor(Math.random() * 10000),
      });
    }

    for (const datum of data) {
      await em.upsert(LeadsPriorityTeamEntity, datum);
    }

    await em.flush();
  }
}
