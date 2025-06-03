import { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { CommentReactionEntity } from 'src/notes/adapters/database/entities/main/comment-reaction.entity';
import { NoteCommentEntity } from 'src/notes/adapters/database/entities/main/note-comment.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { v4 } from 'uuid';

export class CommentReactionSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    const users = await em.find(UserEntity, {
      id: 'google-oauth2_101560765837178793353',
    });
    const noteComments = await em.find(NoteCommentEntity, {});

    const reactions = [];
    for (const comment of noteComments) {
      const reaction = {
        comment: comment,
        emoji: '✅',
        user: users[0],
        created_at: new Date(),
        updated_at: new Date(),
        id: v4(),
      };
      reactions.push(reaction);
    }

    for (const relation of reactions) {
      await em.upsert(CommentReactionEntity, relation);
    }
    await em.flush();
  }
}
