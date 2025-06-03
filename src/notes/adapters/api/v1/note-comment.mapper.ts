import { Inject, Injectable } from '@nestjs/common';
import { CreateNoteCommentReq, UpdateNoteCommentReq } from './dto/note.req';
import { NoteCommentRes } from './dto/note.res';
import { Temporal } from '@js-temporal/polyfill';
import {
  NoteComment,
  NoteCommentRecord,
} from 'src/notes/domain/models/note-comment.model';
import { CommentReactionApiV1Mapper } from './comment-reaction.mapper';

@Injectable()
export class NoteCommentApiV1Mapper {
  constructor(
    @Inject(CommentReactionApiV1Mapper)
    private readonly commentReactionMapper: CommentReactionApiV1Mapper,
  ) {}
  fromCreateReq(req: CreateNoteCommentReq): NoteCommentRecord {
    return new NoteCommentRecord(
      req.comment_identifier,
      req.start_position,
      req.end_position,
      req.content,
      Temporal.Now.instant(),
      Temporal.Now.instant(),
      false,
      req.parent_comment_id,
    );
  }

  fromUpdatePatchReq(
    req: UpdateNoteCommentReq,
    domain: NoteComment,
  ): NoteCommentRecord {
    const noteCommentRecord = { ...domain.principal.record };
    // only parent comment can be resolved
    if (
      !domain.principal.record.parentCommentId &&
      req.is_resolved !== undefined
    )
      noteCommentRecord.isResolved = req.is_resolved;
    if (req.content) noteCommentRecord.content = req.content;
    noteCommentRecord.updatedAt = Temporal.Now.instant();
    return noteCommentRecord;
  }

  toRes(domain: NoteComment): NoteCommentRes {
    const noteCommentPrincipal = domain.principal;
    return {
      id: noteCommentPrincipal.id,
      user_id: domain.user.id,
      user_name: domain.user.record.name,
      note_id: domain.noteId,
      comment_identifier: noteCommentPrincipal.record.commentIdentifier,
      content: noteCommentPrincipal.record.content,
      is_resolved: noteCommentPrincipal.record.isResolved,
      created_at: noteCommentPrincipal.record.createdAt.toString(),
      updated_at: noteCommentPrincipal.record.updatedAt.toString(),
      deleted_at: noteCommentPrincipal.record.deletedAt?.toString(),
      emojis: noteCommentPrincipal.record.emojis?.map(val =>
        this.commentReactionMapper.toRes(val),
      ),
      parent_comment_id: noteCommentPrincipal.record.parentCommentId,
      replies: noteCommentPrincipal.record.replies?.map(val => this.toRes(val)),
    };
  }
}
