import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { NoteCommentEntity } from 'src/notes/adapters/database/entities/main/note-comment.entity';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

export class NoteCommentSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users = await em.find(UserEntity, {
      id: 'google-oauth2_101560765837178793353',
    });
    const notes = await em.find(NoteEntity, {});

    const noteComments = [];

    for (const note of notes) {
      const comment = new NoteCommentEntity();
      comment.note = note;
      comment.commentIdentifier = note.content.split(' ')[0];
      (comment.content =
        '1 Beatae voluptatem dicta et assumenda fugit eaque quidem consequatur. Fuga unde provident. Id reprehenderit soluta facilis est laborum laborum. Illum aut non ut. Est nulla rem ipsa. Voluptatibus quo pariatur est. Temporibus deleniti occaecati pariatur nemo est molestias voluptas. Doloribus commodi et et exercitationem vel et. Omnis inventore cum aut amet. Sapiente deleniti et. Ducimus maiores eum. Rem dolorem itaque aliquam.'),
        (comment.user = users[0]);
      comment.createdAt = new Date();
      comment.updatedAt = new Date();
      comment.startPosition = 0;
      comment.endPosition = note.content.split(' ')[0].length - 1;
      noteComments.push(comment);
    }

    for (const relation of noteComments) {
      await em.persistAndFlush(relation);
    }
    const newComments = await em.find(NoteCommentEntity, {});
    for (const comment of newComments) {
      const reply = new NoteCommentEntity();
      reply.note = comment.note;
      reply.commentIdentifier = comment.commentIdentifier;
      (reply.content =
        '2 Beatae voluptatem dicta et assumenda fugit eaque quidem consequatur. Fuga unde provident. Id reprehenderit soluta facilis est laborum laborum. Illum aut non ut. Est nulla rem ipsa. Voluptatibus quo pariatur est. Temporibus deleniti occaecati pariatur nemo est molestias voluptas. Doloribus commodi et et exercitationem vel et. Omnis inventore cum aut amet. Sapiente deleniti et. Ducimus maiores eum. Rem dolorem itaque aliquam.'),
        (reply.user = users[0]);
      reply.createdAt = new Date();
      reply.updatedAt = new Date();
      reply.parentCommentId = comment;
      reply.startPosition = comment.startPosition;
      reply.endPosition = comment.endPosition;

      comment.replies.add(reply);
      await em.persistAndFlush(comment);
    }
  }
}
