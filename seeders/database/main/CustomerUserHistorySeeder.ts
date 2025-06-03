import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { CustomerUserHistoryEntity } from 'src/users/adapters/database/entities/main/customer-user-history.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

export class CustomUserHistorySeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const userIdCustomerIdMap: Record<string, number[]> = {
      'google-oauth2_101560765837178793353': [
        // Demo
        5,
        // Lead
        13,
        // Incomplete
        24,
        // Pending
        51,
        // Open
        23, 40, 73, 151, 158, 240, 246, 286, 287, 364, 365, 366, 367, 368, 369,
      ],
      'google-oauth2_116374887377198961453': [
        23, 40, 371, 372, 373, 455, 461, 677, 715, 996, 6159,
      ],
    };

    const users = await em.find(UserEntity, {
      id: Object.keys(userIdCustomerIdMap),
    });

    const customerUserRelations = [];
    for (const user of users) {
      const customerIds = userIdCustomerIdMap[user.id];
      for (const customerId of customerIds) {
        const customerUserRelation = {
          user: user, // Assuming you have 'users' defined somewhere
          customer_id: customerId,
          created_at: new Date(),
          updated_at: new Date(),
          assignment_modified_at: new Date(),
          is_assigned: true,
        };
        customerUserRelations.push(customerUserRelation);
      }
    }

    for (const relation of customerUserRelations) {
      await em.upsert(CustomerUserHistoryEntity, relation);
    }
    await em.flush();
  }
}
