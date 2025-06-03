import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { NoteDataMapper } from './note.mapper';
import { INoteRepository } from '../../domain/note.repository';
import {
  Note,
  NoteRecord,
  PaginatedNote,
} from '../../domain/models/note.model';
import { NoteEntity } from './entities/main/note.entity';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

@Injectable()
export class NoteRepository implements INoteRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(NoteDataMapper)
    private readonly mapper: NoteDataMapper,
  ) {}

  async create(userPrincipal: UserPrincipal, note: NoteRecord): Promise<Note> {
    const userReference = this.db.getReference(UserEntity, userPrincipal.id);

    const data = this.mapper.fromRecord(userReference, note);
    this.db.create(NoteEntity, data);
    this.db.persist(data);
    await this.db.flush();
    return this.mapper.toDomain(data);
  }

  async delete(id: string): Promise<void> {
    const note = this.db.getReference(NoteEntity, id);
    await this.db.remove(note).flush();
  }

  async get(id: string): Promise<Note | null> {
    const note = await this.getOnlyCommentTrashed(id);
    if (!note) return null;
    const noteRecord = note.principal.record;
    note.principal.record.comments = noteRecord.comments?.filter(
      val => !val.principal.record.deletedAt,
    );
    return note;
  }

  async getTrashed(id: string): Promise<Note | null> {
    const note = await this.db.findOne(NoteEntity, id, {
      populate: ['user', 'comments'],
    });
    if (!note) return null;
    return this.mapper.toDomain(note);
  }

  async getOnlyCommentTrashed(id: string): Promise<Note | null> {
    const note = await this.db.findOne(
      NoteEntity,
      { id, deletedAt: null },
      {
        populate: ['user', 'comments'],
      },
    );
    if (!note) return null;
    return this.mapper.toDomain(note);
  }

  async search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedNote> {
    const [data, totalRecords] = await this.db.findAndCount(
      NoteEntity,
      filters ?? {},
      {
        orderBy,
        limit,
        offset,
        populate: ['user'],
      },
    );

    if (!limit) limit = data.length;
    if (!offset) offset = 0;
    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecords / limit);

    const res = data.map(x => this.mapper.toDomain(x));
    return {
      pageNumber,
      pageSize,
      totalPages,
      totalRecords,
      data: res,
    };
  }

  async update(id: string, note: NoteRecord): Promise<Note> {
    const oldNoteEntity = await this.get(id);
    if (oldNoteEntity == null) throw new Error('Note not found');
    const userPrincipal = oldNoteEntity.user;

    const userReference = this.db.getReference(UserEntity, userPrincipal.id);

    const v2 = this.mapper.fromRecord(userReference, note);
    const v1 = this.db.getReference(NoteEntity, id);
    v2.id = v1.id;

    Object.assign(v1, v2);
    await this.db.flush();
    return this.mapper.toDomain(v1);
  }
}
