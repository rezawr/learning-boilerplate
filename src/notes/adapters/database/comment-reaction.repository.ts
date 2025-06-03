import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentPrincipal } from 'src/notes/domain/models/note-comment.model';
import { NoteCommentEntity } from './entities/main/note-comment.entity';
import { ICommentReactionRepository } from 'src/notes/domain/comment-reaction.repository';
import {
  CommentReaction,
  CommentReactionRecord,
} from 'src/notes/domain/models/comment-reaction.model';
import { CommentReactionDataMapper } from './comment-reaction.mapper';
import { CommentReactionEntity } from './entities/main/comment-reaction.entity';

@Injectable()
export class CommentReactionRepository implements ICommentReactionRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(CommentReactionDataMapper)
    private readonly mapper: CommentReactionDataMapper,
  ) {}

  async create(
    userPrincipal: UserPrincipal,
    noteCommentPrincipal: NoteCommentPrincipal,
    commentReaction: CommentReactionRecord,
  ): Promise<CommentReaction> {
    const userReference = this.db.getReference(UserEntity, userPrincipal.id);
    const noteCommentReference = this.db.getReference(
      NoteCommentEntity,
      noteCommentPrincipal.id,
    );

    const data = this.mapper.fromRecord(
      userReference,
      noteCommentReference,
      commentReaction,
    );
    this.db.create(CommentReactionEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.mapper.toDomain(data);
  }

  async delete(id: string): Promise<void> {
    const commentReaction = this.db.getReference(CommentReactionEntity, id);
    await this.db.remove(commentReaction).flush();
  }

  async get(id: string): Promise<CommentReaction | null> {
    const commentReaction = await this.db.findOne(CommentReactionEntity, id, {
      populate: ['user', 'comment'],
    });
    if (!commentReaction) return null;
    return this.mapper.toDomain(commentReaction);
  }

  async search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<CommentReaction[]> {
    const data = await this.db.find(CommentReactionEntity, filters ?? {}, {
      orderBy,
      limit,
      offset: skip,
      populate: ['user', 'comment'],
    });
    const res = data.map(x => this.mapper.toDomain(x));
    return res;
  }

  async update(
    id: string,
    commentReaction: CommentReactionRecord,
  ): Promise<CommentReaction> {
    const oldCommentReaction = await this.get(id);
    if (oldCommentReaction == null)
      throw new Error('Comment Reaction not found');
    const userPrincipal = oldCommentReaction.user;
    const userReference = this.db.getReference(UserEntity, userPrincipal.id);
    const noteCommentReference = this.db.getReference(
      NoteCommentEntity,
      oldCommentReaction.commentId,
    );

    const v1 = this.db.getReference(CommentReactionEntity, id);
    const v2 = this.mapper.fromRecord(
      userReference,
      noteCommentReference,
      commentReaction,
      v1.id,
    );

    Object.assign(v1, v2);
    await this.db.flush();
    return this.mapper.toDomain(v1);
  }
}
