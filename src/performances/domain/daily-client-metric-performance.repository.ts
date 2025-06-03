import { SearchOptions } from 'src/common/utils.repository';
import { DailyClientMetricEntity } from '../adapters/database/entities/redshift/daily-client-metric.entity';
import { PaginatedDailyClientMetricRecord } from './models/client-metric-performance.model';

interface IDailyClientMetricRepository {
  get(id: string): Promise<DailyClientMetricEntity[]>;
  search(
    options: SearchOptions<DailyClientMetricEntity>,
  ): Promise<PaginatedDailyClientMetricRecord>;
}

export type { IDailyClientMetricRepository };
