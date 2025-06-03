import { Temporal } from '@js-temporal/polyfill';
import { UserPrincipal } from 'src/users/domain/models/user.model';

class CommentReaction {
  constructor(
    readonly principal: CommentReactionPrincipal,
    readonly user: UserPrincipal,
    readonly commentId: string,
  ) {}
}

class CommentReactionPrincipal {
  constructor(
    readonly id: string,
    readonly record: CommentReactionRecord,
  ) {}
}

class CommentReactionRecord {
  constructor(
    readonly emoji: string,
    readonly createdAt: Temporal.Instant,
    readonly updatedAt: Temporal.Instant,
    readonly deletedAt?: Temporal.Instant,
  ) {}
}

export { CommentReaction, CommentReactionRecord, CommentReactionPrincipal };
