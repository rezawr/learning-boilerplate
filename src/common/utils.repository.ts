import { FILTER_OPERATOR } from './utils.enum';

type OrderParams<T> = {
  [K in keyof T]?: 'ASC' | 'DESC';
};

type QueryOperator<T> =
  | {
      $in?: T[];
    }
  | T;

interface FilterOptions {
  [key: string]: QueryOperator<string | number | boolean | Date>;
}

interface SearchOptions<T> {
  filters?: FilterOptions;
  orderBy?: OrderParams<T>;
  limit: number;
  offset: number;
  fields?: (keyof T)[];
}

type ComplexColumnTypeOptions =
  | string
  | number
  | boolean
  | Date
  | string[]
  | number[];

type AdvanceQueryOptions<T> = {
  [K in keyof T]?: {
    [operator in FILTER_OPERATOR]?: ComplexColumnTypeOptions;
  };
};

interface ComplexFilterOptions<T> {
  $and: AdvanceQueryOptions<T>[];
}

interface ComplexSearchOptions<T> {
  filters?: ComplexFilterOptions<T>;
  orderBy?: OrderParams<T>;
  limit?: number;
  offset?: number;
  fields?: (keyof T)[];
}

export {
  OrderParams,
  SearchOptions,
  ComplexSearchOptions,
  ComplexFilterOptions,
  AdvanceQueryOptions,
  ComplexColumnTypeOptions,
};
