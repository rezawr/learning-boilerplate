import { SearchOptions } from 'src/common/utils.repository';
import { DailyOutputMetricEntity } from '../adapters/database/entities/redshift/daily-output-metric.entity';
import {
  DailyOutputMetricRecordWithAggregatedProperties,
  PaginatedDailyOutputMetricRecord,
} from './models/output-metric-performance.model';

interface IDailyOutputMetricRepository {
  get(id: string): Promise<DailyOutputMetricEntity[]>;
  search(
    options: SearchOptions<DailyOutputMetricEntity>,
  ): Promise<PaginatedDailyOutputMetricRecord>;
  aggregateSearch(
    options: any,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]>;
}

export type { IDailyOutputMetricRepository, SearchOptions };
