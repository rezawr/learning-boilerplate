import { Injectable } from '@nestjs/common';
import { CreateCommentReactionReq } from './dto/note.req';
import { CommentReactionRes } from './dto/note.res';
import { Temporal } from '@js-temporal/polyfill';
import {
  CommentReaction,
  CommentReactionRecord,
} from 'src/notes/domain/models/comment-reaction.model';

@Injectable()
export class CommentReactionApiV1Mapper {
  fromCreateReq(req: CreateCommentReactionReq): CommentReactionRecord {
    return new CommentReactionRecord(
      req.emoji,
      Temporal.Now.instant(),
      Temporal.Now.instant(),
    );
  }

  toRes(domain: CommentReaction): CommentReactionRes {
    const commentReactionPrincipal = domain.principal;
    return {
      id: commentReactionPrincipal.id,
      user_id: domain.user.id,
      user_name: domain.user.record.name,
      note_comment_id: domain.commentId,
      emoji: commentReactionPrincipal.record.emoji,
      created_at: commentReactionPrincipal.record.createdAt.toString(),
      updated_at: commentReactionPrincipal.record.updatedAt.toString(),
      deleted_at: commentReactionPrincipal.record.deletedAt?.toString(),
    };
  }
}
