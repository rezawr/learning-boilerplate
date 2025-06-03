import { IsOptional, Max, Min } from 'class-validator';
import { AdvanceQueryWithPagination } from 'src/common/common.req';
import { AdvanceQueryOptions } from 'src/common/utils.repository';
import { NOTE_CATEGORIES } from 'src/notes/domain/models/note.model';
import {
  createQueryFilter,
  createQueryOptions,
} from 'src/users/adapters/api/v1/helper';

class CreateNoteReq {
  readonly topic!: string;
  readonly content!: string;
  readonly categories!: NOTE_CATEGORIES[];
  readonly created_at?: string;
  readonly created_by?: string;
  readonly updated_at?: string;
  readonly updated_by?: string;
  readonly customer_id?: number;
}

class CreateNoteCommentReq {
  readonly comment_identifier!: string;
  readonly start_position!: number;
  readonly end_position!: number;
  readonly content!: string;
  readonly parent_comment_id?: string;
}

class CreateCommentReactionReq {
  readonly emoji!: string;
}

class UpdateNoteCommentReq {
  readonly content?: string;
  readonly is_resolved?: boolean;
}

class NoteAdvanceQuery extends AdvanceQueryWithPagination {
  @IsOptional()
  customerId?: number;
}

class SearchNoteCommentQuery {
  @IsOptional()
  start_position?: number;

  @IsOptional()
  end_position?: number;

  @IsOptional()
  comment_identifier?: number;

  @IsOptional()
  @Max(100)
  @Min(1)
  limit?: number;

  @IsOptional()
  @Min(0)
  skip?: number;
}

function createNoteQueryFilter<T>(
  filters: string[] | string,
): AdvanceQueryOptions<T>[] {
  const arrayColumns = ['categories'];
  const queryFilters = createQueryFilter(filters, arrayColumns);

  return queryFilters;
}

function createNoteQueryOptions<T>(query: AdvanceQueryWithPagination): any {
  const filterArrayColumns = ['categories'];
  const queryOptions = createQueryOptions<T>(query, filterArrayColumns);

  return queryOptions;
}

export {
  CreateNoteReq,
  NoteAdvanceQuery,
  CreateCommentReactionReq,
  CreateNoteCommentReq,
  UpdateNoteCommentReq,
  SearchNoteCommentQuery,
  createNoteQueryFilter,
  createNoteQueryOptions,
};
