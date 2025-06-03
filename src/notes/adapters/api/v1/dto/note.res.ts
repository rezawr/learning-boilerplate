import { NoteComment } from 'src/notes/domain/models/note-comment.model';
import { NOTE_CATEGORIES } from 'src/notes/domain/models/note.model';

class NoteRes {
  readonly id!: string;
  readonly topic!: string;
  readonly content!: string;
  readonly categories!: NOTE_CATEGORIES[];
  readonly created_at!: string;
  readonly created_by!: string;
  readonly updated_at!: string;
  readonly updated_by!: string;
  readonly customer_id?: number;
  readonly customer_name?: string;
}

class PaginatedNoteRes {
  readonly page_number!: number;
  readonly page_size!: number;
  readonly total_pages!: number;
  readonly total_records!: number;
  readonly data!: NoteRes[];
}

class NoteResWithComments extends NoteRes {
  constructor() {
    super();
  }
  readonly comments?: NoteComment[];
}

class NoteCommentRes {
  readonly id!: string;
  readonly user_id!: string;
  readonly user_name!: string;
  readonly note_id!: string;
  readonly comment_identifier!: string;
  readonly content!: string;
  readonly is_resolved!: boolean;
  readonly parent_comment_id?: string;
  readonly created_at?: string;
  readonly updated_at?: string;
  readonly replies?: NoteCommentRes[];
  readonly emojis?: CommentReactionRes[];
  readonly deleted_at?: string;
}

class CommentReactionRes {
  readonly id!: string;
  readonly emoji!: string;
  readonly user_id!: string;
  readonly user_name!: string;
  readonly note_comment_id!: string;
  readonly created_at?: string;
  readonly updated_at?: string;
  readonly deleted_at?: string;
}

export {
  NoteRes,
  PaginatedNoteRes,
  NoteResWithComments,
  NoteCommentRes,
  CommentReactionRes,
};
