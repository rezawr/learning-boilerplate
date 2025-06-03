import { UserPrincipal } from 'src/users/domain/models/user.model';
import { NoteCommentPrincipal } from './models/note-comment.model';
import {
  CommentReaction,
  CommentReactionRecord,
} from './models/comment-reaction.model';

interface ICommentReactionRepository {
  search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<CommentReaction[]>;

  get(id: string): Promise<CommentReaction | null>;

  create(
    userPrincipal: UserPrincipal,
    noteCommentPrincipal: NoteCommentPrincipal,
    commentReaction: CommentReactionRecord,
  ): Promise<CommentReaction>;

  update(
    id: string,
    commentReaction: CommentReactionRecord,
  ): Promise<CommentReaction>;

  delete(id: string): Promise<void>;
}

export type { ICommentReactionRepository };
