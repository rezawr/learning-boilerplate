import { UserPrincipal } from 'src/users/domain/models/user.model';
import { NotePrincipal } from './models/note.model';
import { NoteComment, NoteCommentRecord } from './models/note-comment.model';

interface INoteCommentRepository {
  search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<NoteComment[]>;

  get(id: string): Promise<NoteComment | null>;

  create(
    userPrincipal: UserPrincipal,
    notePrincipal: NotePrincipal,
    noteComment: NoteCommentRecord,
  ): Promise<NoteComment>;

  update(id: string, noteComment: NoteCommentRecord): Promise<NoteComment>;

  delete(id: string): Promise<void>;
}

export type { INoteCommentRepository };
