import { Inject, Injectable } from '@nestjs/common';
import {
  NOTE_CATEGORIES,
  Note,
  NotePrincipal,
  NoteRecord,
} from '../../domain/models/note.model';
import { NoteEntity } from './entities/main/note.entity';
import { Temporal } from '@js-temporal/polyfill';
import { UserDataMapper } from 'src/users/adapters/database/user.mapper';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { NoteCommentDataMapper } from './note-comment.mapper';

@Injectable()
export class NoteDataMapper {
  constructor(
    @Inject(UserDataMapper)
    private readonly userMapper: UserDataMapper,
    @Inject(NoteCommentDataMapper)
    private readonly noteCommentMapper: NoteCommentDataMapper,
  ) {}

  fromRecord(userReference: UserEntity, domain: NoteRecord): NoteEntity {
    const entity = new NoteEntity();
    entity.user = userReference;
    entity.topic = domain.topic;
    entity.content = domain.content;
    entity.categories = domain.categories;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.createdBy = domain.createdBy;
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);
    entity.updatedBy = domain.updatedBy;
    entity.customerId = domain.customerId;
    if (domain.deletedAt)
      entity.deletedAt = new Date(domain.deletedAt.epochMilliseconds);
    return entity;
  }

  fromPrincipal(userReference: UserEntity, domain: NotePrincipal): NoteEntity {
    const entity = this.fromRecord(userReference, domain.record);
    entity.id = domain.id;
    return entity;
  }

  toRecord(data: NoteEntity, customerName?: string): NoteRecord {
    return new NoteRecord(
      data.topic,
      data.content,
      data.categories as NOTE_CATEGORIES[],
      Temporal.Instant.fromEpochMilliseconds(data.createdAt.valueOf()),
      data.createdBy,
      Temporal.Instant.fromEpochMilliseconds(data.updatedAt.valueOf()),
      data.updatedBy,
      data.customerId,
      data.deletedAt
        ? Temporal.Instant.fromEpochMilliseconds(data.deletedAt.valueOf())
        : undefined,
      customerName,
      data.comments.isInitialized()
        ? data.comments.map(val => this.noteCommentMapper.toDomain(val))
        : undefined,
    );
  }

  toPrincipal(data: NoteEntity, customerName?: string): NotePrincipal {
    return new NotePrincipal(data.id, this.toRecord(data, customerName));
  }

  toDomain(data: NoteEntity, customerName?: string): Note {
    const userPrincipal = this.userMapper.toPrincipal(data.user);
    return new Note(this.toPrincipal(data, customerName), userPrincipal);
  }
}
