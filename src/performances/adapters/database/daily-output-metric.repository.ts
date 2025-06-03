import { EntityManager } from '@mikro-orm/postgresql';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Inject, Injectable } from '@nestjs/common';
import { contexts } from 'src/constants';
import {
  IDailyOutputMetricRepository,
  SearchOptions,
} from 'src/performances/domain/daily-output-metric-performance.repository';
import { DailyOutputMetricEntity } from './entities/redshift/daily-output-metric.entity';
import {
  AGGREGATED_METRIC_COLUMN_VALUE,
  DailyOutputMetricRecordWithAggregatedProperties,
  PaginatedDailyOutputMetricRecord,
} from 'src/performances/domain/models/output-metric-performance.model';
import { DailyOutputMetricPerformanceDataMapper } from './daily-output-metric-performance.mapper';

@Injectable()
export class DailyOutputMetricRepository
  implements IDailyOutputMetricRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(DailyOutputMetricPerformanceDataMapper)
    private readonly mapper: DailyOutputMetricPerformanceDataMapper,
  ) {}

  async get(id: string): Promise<DailyOutputMetricEntity[]> {
    const data = await this.db.find(
      DailyOutputMetricEntity,
      { rm_id: id },
      { limit: 50 },
    );
    return data;
  }

  async search(
    options: SearchOptions<DailyOutputMetricEntity>,
  ): Promise<PaginatedDailyOutputMetricRecord> {
    const { filters = {}, orderBy, limit, offset } = options;
    const [data, totalRecords] = await this.db.findAndCount(
      DailyOutputMetricEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
      },
    );

    const pageNumber = offset && limit ? offset / limit + 1 : 1;
    const pageSize = data.length;
    const totalPages = limit ? Math.ceil(totalRecords / limit) : 1;
    const records = data.map(d => {
      return this.mapper.toRecord(d);
    });

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: records,
    };
  }

  async aggregateSearch(
    options?: any,
  ): Promise<DailyOutputMetricRecordWithAggregatedProperties[]> {
    let selectValue: any[] = Object.values(AGGREGATED_METRIC_COLUMN_VALUE).map(
      val => `SUM(${val}) ${val}`,
    );
    selectValue = [...selectValue, 'rm_id', 'rm_name'];

    const queryBuilder = this.db.qb(DailyOutputMetricEntity);

    //select
    queryBuilder.select(selectValue);

    //where
    if (options?.filters) queryBuilder.where(options.filters);

    //group by
    queryBuilder.groupBy(['rm_id', 'rm_name']);

    //order by
    if (options?.orderBy) queryBuilder.orderBy(options.orderBy);

    if (options?.limit) queryBuilder.limit(options.limit);

    if (options?.skip) queryBuilder.offset(options.skip);

    const result = await queryBuilder.execute();

    return result.map((val: any) => this.mapper.toAggregatedRecord(val));
  }
}
