import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { NotePrincipal } from '../../domain/models/note.model';
import { NoteEntity } from './entities/main/note.entity';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { INoteCommentRepository } from 'src/notes/domain/note-comment.repository';
import {
  NoteComment,
  NoteCommentRecord,
} from 'src/notes/domain/models/note-comment.model';
import { NoteCommentDataMapper } from './note-comment.mapper';
import { NoteCommentEntity } from './entities/main/note-comment.entity';

@Injectable()
export class NoteCommentRepository implements INoteCommentRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(NoteCommentDataMapper)
    private readonly mapper: NoteCommentDataMapper,
  ) {}

  async create(
    userPrincipal: UserPrincipal,
    notePrincipal: NotePrincipal,
    noteComment: NoteCommentRecord,
  ): Promise<NoteComment> {
    const userReference = this.db.getReference(UserEntity, userPrincipal.id);
    const noteReference = this.db.getReference(NoteEntity, notePrincipal.id);

    const data = this.mapper.fromRecord(
      userReference,
      noteReference,
      noteComment,
      noteComment.parentCommentId
        ? this.db.getReference(NoteCommentEntity, noteComment.parentCommentId)
        : undefined,
    );
    this.db.create(NoteCommentEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.mapper.toDomain(data);
  }

  async delete(id: string): Promise<void> {
    const noteComment = this.db.getReference(NoteCommentEntity, id);
    await this.db.remove(noteComment).flush();
  }

  async get(id: string): Promise<NoteComment | null> {
    const noteComment = await this.db.findOne(NoteCommentEntity, id, {
      populate: ['user', 'note'],
    });
    if (!noteComment) return null;
    return this.mapper.toDomain(noteComment);
  }

  async search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]> {
    const data = await this.db.find(NoteCommentEntity, filters ?? {}, {
      orderBy,
      limit,
      offset: skip,
      populate: ['user', 'note', 'emojis', 'replies'],
    });
    const res = data.map(x => this.mapper.toDomain(x));
    return res;
  }

  async update(
    id: string,
    noteComment: NoteCommentRecord,
  ): Promise<NoteComment> {
    const parentReference = noteComment.parentCommentId
      ? this.db.getReference(NoteCommentEntity, noteComment.parentCommentId)
      : undefined;
    const v1 = this.db.getReference(NoteCommentEntity, id);
    // map manually
    this.mapper.updateFromRecord(v1, noteComment, parentReference);

    await this.db.flush();
    return this.mapper.toDomain(v1);
  }
}
