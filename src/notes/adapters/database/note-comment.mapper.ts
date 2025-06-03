import { Inject, Injectable } from '@nestjs/common';
import { Temporal } from '@js-temporal/polyfill';
import { UserDataMapper } from 'src/users/adapters/database/user.mapper';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentEntity } from './entities/main/note-comment.entity';
import {
  NoteComment,
  NoteCommentPrincipal,
  NoteCommentRecord,
} from 'src/notes/domain/models/note-comment.model';
import { CommentReactionDataMapper } from './comment-reaction.mapper';
import { NoteEntity } from './entities/main/note.entity';

@Injectable()
export class NoteCommentDataMapper {
  constructor(
    @Inject(UserDataMapper)
    private readonly userMapper: UserDataMapper,
    @Inject(CommentReactionDataMapper)
    private readonly commentReactionMapper: CommentReactionDataMapper,
  ) {}

  updateFromRecord(
    entity: NoteCommentEntity,
    domain: NoteCommentRecord,
    parentReference?: NoteCommentEntity,
  ): NoteCommentEntity {
    entity.isResolved = domain.isResolved;
    entity.content = domain.content;
    entity.commentIdentifier = domain.commentIdentifier;
    entity.startPosition = domain.startPosition;
    entity.endPosition = domain.endPosition;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);
    if (domain.deletedAt)
      entity.deletedAt = new Date(domain.deletedAt.epochMilliseconds);
    if (parentReference) entity.parentCommentId = parentReference;
    return entity;
  }

  fromRecord(
    userReference: UserEntity,
    noteReference: NoteEntity,
    domain: NoteCommentRecord,
    parentReference?: NoteCommentEntity,
  ): NoteCommentEntity {
    const entity = new NoteCommentEntity();
    entity.user = userReference;
    entity.note = noteReference;
    entity.isResolved = domain.isResolved;
    entity.content = domain.content;
    entity.commentIdentifier = domain.commentIdentifier;
    entity.startPosition = domain.startPosition;
    entity.endPosition = domain.endPosition;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);
    if (domain.deletedAt)
      entity.deletedAt = new Date(domain.deletedAt.epochMilliseconds);
    if (parentReference) entity.parentCommentId = parentReference;
    return entity;
  }

  fromPrincipal(
    userReference: UserEntity,
    noteReference: NoteEntity,
    domain: NoteCommentPrincipal,
  ): NoteCommentEntity {
    const entity = this.fromRecord(userReference, noteReference, domain.record);
    entity.id = domain.id;
    return entity;
  }

  toRecord(data: NoteCommentEntity): NoteCommentRecord {
    return new NoteCommentRecord(
      data.commentIdentifier,
      +data.startPosition,
      +data.endPosition,
      data.content,
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      Temporal.Instant.fromEpochMilliseconds(data.updatedAt.valueOf()),
      data.isResolved,
      data.parentCommentId?.id,
      data.deletedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.deletedAt.valueOf())
        : undefined,
      data.replies.isInitialized()
        ? data.replies.map(val => this.toDomain(val))
        : undefined,
      data.emojis.isInitialized()
        ? data.emojis.map(val => this.commentReactionMapper.toDomain(val))
        : undefined,
    );
  }

  toPrincipal(data: NoteCommentEntity): NoteCommentPrincipal {
    return new NoteCommentPrincipal(data.id, this.toRecord(data));
  }

  toDomain(data: NoteCommentEntity): NoteComment {
    const userPrincipal = this.userMapper.toPrincipal(data.user);
    return new NoteComment(this.toPrincipal(data), userPrincipal, data.note.id);
  }
}
