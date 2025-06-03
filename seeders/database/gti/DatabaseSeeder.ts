import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { KycSeeder } from './KycSeeder';
import { LabelSeeder } from './LabelSeeder';
import { UserSeeder } from './UserSeeder';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    return await this.call(em, [UserSeeder, KycSeeder, LabelSeeder]);
  }
}
