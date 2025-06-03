import { Temporal } from '@js-temporal/polyfill';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { NoteComment } from './note-comment.model';

enum NOTE_CATEGORIES {
  FEATURE_SUGGESTION = 'feature_suggestion',
  PROMOTION = 'promotion',
  MARKET_INSIGHT = 'market_insight',
  SALES = 'sales',
  ISSUE = 'issue',
  FEEDBACK = 'feedback',
  OTHERS = 'others',
}

enum NOTE_FILTERED_COLUMN {
  CUSTOMER_ID = 'customer_id',
  CREATED_AT = 'created_at',
  CREATED_BY = 'created_by',
  UPDATED_AT = 'updated_at',
  UPDATED_BY = 'updated_by',
  CATEGORIES = 'categories',
  TOPIC = 'topic',
  CONTENT = 'content',
}

class Note {
  constructor(
    readonly principal: NotePrincipal,
    readonly user: UserPrincipal,
  ) {}
}

class NotePrincipal {
  constructor(
    readonly id: string,
    readonly record: NoteRecord,
  ) {}
}

class NoteRecord {
  constructor(
    readonly topic: string,
    readonly content: string,
    readonly categories: NOTE_CATEGORIES[],
    readonly createdAt: Temporal.Instant,
    readonly createdBy: string,
    readonly updatedAt: Temporal.Instant,
    readonly updatedBy: string,
    readonly customerId?: number,
    public deletedAt?: Temporal.Instant,
    public customerName?: string,
    public comments?: NoteComment[],
  ) {}
}

class PaginatedNote {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: Note[];
}

export {
  NOTE_CATEGORIES,
  NOTE_FILTERED_COLUMN,
  Note,
  NotePrincipal,
  NoteRecord,
  PaginatedNote,
};
