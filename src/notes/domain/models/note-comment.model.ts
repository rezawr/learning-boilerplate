import { Temporal } from '@js-temporal/polyfill';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { CommentReaction } from './comment-reaction.model';

class NoteComment {
  constructor(
    readonly principal: NoteCommentPrincipal,
    readonly user: UserPrincipal,
    readonly noteId: string,
  ) {}
}

class NoteCommentPrincipal {
  constructor(
    readonly id: string,
    readonly record: NoteCommentRecord,
  ) {}
}

class NoteCommentRecord {
  constructor(
    readonly commentIdentifier: string,
    readonly startPosition: number,
    readonly endPosition: number,
    public content: string,
    readonly createdAt: Temporal.Instant,
    readonly updatedAt: Temporal.Instant,
    public isResolved: boolean,
    readonly parentCommentId?: string,
    public deletedAt?: Temporal.Instant,
    public replies?: NoteComment[],
    public emojis?: CommentReaction[],
  ) {}
}

export { NoteComment, NoteCommentPrincipal, NoteCommentRecord };
