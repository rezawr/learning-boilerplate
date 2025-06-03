import { OrderParams } from 'src/common/utils.repository';
import { WeeklyOutputMetricEntity } from '../adapters/database/entities/redshift/weekly-output-metric.entity';
import { PaginatedGenericOutputMetricDetailsRecord } from './models/output-metric-performance.model';

type QueryOperator<T> =
  | {
      $in?: T[];
    }
  | T;

interface FilterOptions {
  [key: string]: QueryOperator<string | number | boolean | Date>;
}

interface SearchOptions<T extends keyof WeeklyOutputMetricEntity> {
  filters?: FilterOptions;
  orderBy?: OrderParams<WeeklyOutputMetricEntity>;
  limit: number;
  offset: number;
  fields?: T[];
}

interface IWeeklyOutputMetricRepository {
  search<T extends keyof WeeklyOutputMetricEntity>(
    options: SearchOptions<T>,
  ): Promise<PaginatedGenericOutputMetricDetailsRecord>;

  getLatestWeekId(): Promise<Date | null>;
}

export type { IWeeklyOutputMetricRepository, SearchOptions };
