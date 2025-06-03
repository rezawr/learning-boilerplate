import { SearchOptions } from 'src/common/utils.repository';
import { PaginatedMonthlyAggregatedMetricRecord } from './models/output-metric-performance.model';
import { MonthlyAggregatedMetricEntity } from '../adapters/database/entities/redshift/monthly-output-metrics.entity';

interface IMonthlyAggregatedMetricRepository {
  get(id: string): Promise<MonthlyAggregatedMetricEntity[]>;
  search(
    options: SearchOptions<MonthlyAggregatedMetricEntity>,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord>;
}

export type { IMonthlyAggregatedMetricRepository };
