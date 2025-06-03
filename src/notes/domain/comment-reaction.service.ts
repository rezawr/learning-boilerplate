import { Inject, Injectable } from '@nestjs/common';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { NoteCommentPrincipal } from './models/note-comment.model';
import { CommentReactionRepository } from '../adapters/database/comment-reaction.repository';
import { ICommentReactionRepository } from './comment-reaction.repository';
import {
  CommentReaction,
  CommentReactionRecord,
} from './models/comment-reaction.model';
import { Temporal } from '@js-temporal/polyfill';

interface ICommentReactionService {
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
  softDelete(id: string): Promise<CommentReaction | null>;
}

@Injectable()
class CommentReactionService implements ICommentReactionService {
  constructor(
    @Inject(CommentReactionRepository)
    private readonly repo: ICommentReactionRepository,
  ) {}

  async create(
    userPrincipal: UserPrincipal,
    noteCommentPrincipal: NoteCommentPrincipal,
    props: CommentReactionRecord,
  ): Promise<CommentReaction> {
    const commentReaction = await this.repo.create(
      userPrincipal,
      noteCommentPrincipal,
      props,
    );
    return commentReaction;
  }

  async delete(id: string): Promise<void> {
    return this.repo.delete(id);
  }

  async softDelete(id: string): Promise<CommentReaction | null> {
    const commentReaction = await this.repo.get(id);
    if (commentReaction == null) return null;
    const deletedReaction = { ...commentReaction.principal.record };
    deletedReaction.deletedAt = Temporal.Now.instant();
    return this.repo.update(id, deletedReaction);
  }

  async get(id: string): Promise<CommentReaction | null> {
    const commentReaction = await this.repo.get(id);
    if (commentReaction == null) return null;

    return commentReaction;
  }

  async search(
    limit?: number,
    skip?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<CommentReaction[]> {
    const commentReactions = await this.repo.search(
      limit,
      skip,
      filters,
      orderBy,
    );
    return commentReactions;
  }

  async update(
    id: string,
    props: CommentReactionRecord,
  ): Promise<CommentReaction> {
    return this.repo.update(id, props);
  }
}

export { CommentReactionService, ICommentReactionService };
