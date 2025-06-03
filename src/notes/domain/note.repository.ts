import { UserPrincipal } from 'src/users/domain/models/user.model';
import { Note, NoteRecord, PaginatedNote } from './models/note.model';

interface INoteRepository {
  search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedNote>;

  get(id: string): Promise<Note | null>;

  getTrashed(id: string): Promise<Note | null>;

  getOnlyCommentTrashed(id: string): Promise<Note | null>;

  create(userPrincipal: UserPrincipal, note: NoteRecord): Promise<Note>;

  update(id: string, blog: NoteRecord): Promise<Note>;

  delete(id: string): Promise<void>;
}

export type { INoteRepository };
