import { Inject, Injectable } from '@nestjs/common';
import { Temporal } from '@js-temporal/polyfill';
import { UserDataMapper } from 'src/users/adapters/database/user.mapper';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentEntity } from './entities/main/note-comment.entity';
import { CommentReactionEntity } from './entities/main/comment-reaction.entity';
import {
  CommentReaction,
  CommentReactionPrincipal,
  CommentReactionRecord,
} from 'src/notes/domain/models/comment-reaction.model';

@Injectable()
export class CommentReactionDataMapper {
  constructor(
    @Inject(UserDataMapper)
    private readonly userMapper: UserDataMapper,
  ) {}
  updateFromRecord(
    entity: CommentReactionEntity,
    domain: CommentReactionRecord,
  ): CommentReactionEntity {
    entity.emoji = domain.emoji;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);
    if (domain.deletedAt)
      entity.deletedAt = new Date(domain.deletedAt.epochMilliseconds);
    return entity;
  }

  fromRecord(
    userReference: UserEntity,
    noteCommentReference: NoteCommentEntity,
    domain: CommentReactionRecord,
    id?: string,
  ): CommentReactionEntity {
    const entity = new CommentReactionEntity();
    if (id) entity.id = id;
    entity.user = userReference;
    entity.comment = noteCommentReference;
    entity.emoji = domain.emoji;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);
    if (domain.deletedAt)
      entity.deletedAt = new Date(domain.deletedAt.epochMilliseconds);
    return entity;
  }

  fromPrincipal(
    userReference: UserEntity,
    noteCommentReference: NoteCommentEntity,
    domain: CommentReactionPrincipal,
  ): CommentReactionEntity {
    const entity = this.fromRecord(
      userReference,
      noteCommentReference,
      domain.record,
    );
    entity.id = domain.id;
    return entity;
  }

  toRecord(data: CommentReactionEntity): CommentReactionRecord {
    return new CommentReactionRecord(
      data.emoji,
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      Temporal.Instant.fromEpochMilliseconds(data.updatedAt.valueOf()),
      data.deletedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.deletedAt.valueOf())
        : undefined,
    );
  }

  toPrincipal(data: CommentReactionEntity): CommentReactionPrincipal {
    return new CommentReactionPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: CommentReactionEntity): CommentReaction {
    const userPrincipal = this.userMapper.toPrincipal(data.user);

    return new CommentReaction(
      this.toPrincipal(data),
      userPrincipal,
      data.comment.id,
    );
  }
}
