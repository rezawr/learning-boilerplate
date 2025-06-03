import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import { NOTE_CATEGORIES } from 'src/notes/domain/models/note.model';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { v4 } from 'uuid';

export class NoteSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users = await em.find(UserEntity, {
      id: 'google-oauth2_101560765837178793353',
    });

    const customerIds = [
      23, 40, 73, 151, 158, 240, 246, 286, 287, 364, 365, 366, 367, 368, 369,
      371, 372, 373, 455, 461, 677, 715, 996, 6159,
    ];

    const noteEntities = [];
    for (const customerId of customerIds) {
      const note = new NoteEntity();
      note.user = users[0]; // Assuming you have 'users' defined somewhere
      note.customerId = customerId;
      note.content =
        '3 Beatae voluptatem dicta et assumenda fugit eaque quidem consequatur. Fuga unde provident. Id reprehenderit soluta facilis est laborum laborum. Illum aut non ut. Est nulla rem ipsa. Voluptatibus quo pariatur est. Temporibus deleniti occaecati pariatur nemo est molestias voluptas. Doloribus commodi et et exercitationem vel et. Omnis inventore cum aut amet. Sapiente deleniti et. Ducimus maiores eum. Rem dolorem itaque aliquam.';
      note.createdBy = users[0].id;
      note.updatedBy = users[0].id;
      note.topic = 'ANY';
      note.id = v4();
      note.createdAt = new Date();
      note.updatedAt = new Date();
      note.categories = [NOTE_CATEGORIES.FEATURE_SUGGESTION];
      noteEntities.push(note);
    }

    for (const relation of noteEntities) {
      em.create(NoteEntity, relation);
      em.persist(relation);
    }
    await em.flush();
  }
}
