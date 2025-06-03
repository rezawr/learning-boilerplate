import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { ManagerRmEntity } from 'src/users/adapters/database/entities/main/manager-rm.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

export class ManagerRmSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users = await em.find(UserEntity, {});

    const managerRmRelations = [
      {
        manager: users[0],
        rm: users[1],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[0],
        rm: users[2],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[0],
        rm: users[0],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[1],
        rm: users[2],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[1],
        rm: users[3],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[1],
        rm: users[4],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[4],
        rm: users[5],
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        manager: users[4],
        rm: users[0],
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    for (const relation of managerRmRelations) {
      await em.upsert(ManagerRmEntity, relation);
    }

    await em.flush();
  }
}
