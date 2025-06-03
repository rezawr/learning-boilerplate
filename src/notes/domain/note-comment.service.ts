import { Inject, Injectable } from '@nestjs/common';
import { NotePrincipal } from './models/note.model';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { NoteComment, NoteCommentRecord } from './models/note-comment.model';
import { NoteCommentRepository } from '../adapters/database/note-comment.repository';
import { INoteCommentRepository } from './note-comment.repository';
import { Temporal } from '@js-temporal/polyfill';

interface INoteCommentService {
  search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]>;

  searchTrashed(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]>;

  get(id: string): Promise<NoteComment | null>;

  getCommentsByNoteId(noteId: string): Promise<NoteComment[]>;

  getTrashed(id: string): Promise<NoteComment | null>;

  create(
    userPrincipal: UserPrincipal,
    notePrincipal: NotePrincipal,
    noteComment: NoteCommentRecord,
  ): Promise<NoteComment>;

  update(id: string, noteComment: NoteCommentRecord): Promise<NoteComment>;

  delete(id: string): Promise<void>;

  softDelete(id: string): Promise<NoteComment | null>;
}

@Injectable()
class NoteCommentService implements INoteCommentService {
  constructor(
    @Inject(NoteCommentRepository)
    private readonly repo: INoteCommentRepository,
  ) {}

  async create(
    userPrincipal: UserPrincipal,
    notePrincipal: NotePrincipal,
    props: NoteCommentRecord,
  ): Promise<NoteComment> {
    const noteComment = await this.repo.create(
      userPrincipal,
      notePrincipal,
      props,
    );
    return noteComment;
  }

  async delete(id: string): Promise<void> {
    return this.repo.delete(id);
  }

  async softDelete(id: string): Promise<NoteComment | null> {
    const noteComment = await this.repo.get(id);
    if (noteComment == null) return null;
    const deletedComment = { ...noteComment.principal.record };
    deletedComment.deletedAt = Temporal.Now.instant();
    return this.repo.update(id, deletedComment);
  }

  async getTrashed(id: string): Promise<NoteComment | null> {
    const noteComment = await this.repo.get(id);
    if (noteComment == null) return null;

    return noteComment;
  }

  async get(id: string): Promise<NoteComment | null> {
    const noteComment = await this.repo.get(id);
    if (noteComment == null) return null;

    if (noteComment.principal.record.deletedAt) return null;

    return noteComment;
  }

  async getCommentsByNoteId(noteId: string): Promise<NoteComment[]> {
    const filters = {
      note: noteId,
    };
    const orderBy = {
      createdAt: 'ASC',
    };

    const noteComments = await this.search(
      undefined,
      undefined,
      filters,
      orderBy,
    );

    return noteComments;
  }

  async search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]> {
    const newFilters = { ...filters };
    newFilters.deleted_at = null;
    const noteComments = await this.repo.search(
      limit,
      skip,
      newFilters,
      orderBy,
    );
    return noteComments.map(val => {
      const tempNoteComments = { ...val };
      tempNoteComments.principal.record.emojis =
        tempNoteComments.principal.record.emojis?.filter(
          emoji => !emoji.principal.record.deletedAt,
        );
      tempNoteComments.principal.record.replies =
        tempNoteComments.principal.record.replies?.filter(
          reply => !reply.principal.record.deletedAt,
        );
      return tempNoteComments;
    });
  }
  async searchTrashed(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]> {
    const noteComments = await this.repo.search(limit, skip, filters, orderBy);
    return noteComments;
  }

  async update(id: string, props: NoteCommentRecord): Promise<NoteComment> {
    return this.repo.update(id, props);
  }
}

export { NoteCommentService, INoteCommentService };
