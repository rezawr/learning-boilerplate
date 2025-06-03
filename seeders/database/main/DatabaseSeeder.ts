import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { ManagerRmSeeder } from './ManagerRmSeeder';
import { UserSeeder } from './UserSeeder';
import { CustomUserSeeder } from './CustomerUserSeeder';
import { CustomerSeeder } from './CustomerSeeder';
import { CustomUserHistorySeeder } from './CustomerUserHistorySeeder';
import { NoteSeeder } from './NoteSeeder';
import { NoteCommentSeeder } from './NoteCommentSeeder';
import { CommentReactionSeeder } from './CommentReactionSeeder';
import { CustomerCallPrioritySeeder } from './CustomerCallPrioritySeeder';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    return await this.call(em, [
      UserSeeder,
      ManagerRmSeeder,
      CustomerSeeder,
      CustomUserSeeder,
      CustomUserHistorySeeder,
      NoteSeeder,
      CustomerCallPrioritySeeder,
    ]);
  }
}
