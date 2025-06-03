import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { DailyOutputMetricSeeder } from './DailyOutputMetricSeeder';
import { WeeklyOutputMetricSeeder } from './WeeklyOutputMetricSeeder';
import { DailyClientMetricSeeder } from './DailyClientMetricSeeder';
import { MonthlyAggregatedMetricSeeder } from './MonthlyAggregatedMetricSeeder';
import { LeadsPriorityTeamSeeder } from './LeadsPriorityTeamSeeder';
import { LeadsRetentionTeamSeeder } from './LeadsRetentionTeamSeeder';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    return await this.call(em, [
      DailyOutputMetricSeeder,
      WeeklyOutputMetricSeeder,
      DailyClientMetricSeeder,
      MonthlyAggregatedMetricSeeder,
      LeadsPriorityTeamSeeder,
      LeadsRetentionTeamSeeder,
    ]);
  }
}
