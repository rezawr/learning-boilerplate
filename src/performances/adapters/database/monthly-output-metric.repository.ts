import { EntityManager } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Inject, Injectable } from '@nestjs/common';
import { contexts } from 'src/constants';
import { IMonthlyAggregatedMetricRepository } from 'src/performances/domain/monthly-output-metric-performance.repository';
import { PaginatedMonthlyAggregatedMetricRecord } from 'src/performances/domain/models/output-metric-performance.model';
import { MonthlyAggregatedMetricEntity } from './entities/redshift/monthly-output-metrics.entity';
import { SearchOptions } from 'src/common/utils.repository';
import { MonthlyAggregatedMetricPerformanceDataMapper } from './monthly-output-metric-performance.mapper';

@Injectable()
export class MonthlyAggregatedMetricRepository
  implements IMonthlyAggregatedMetricRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(MonthlyAggregatedMetricPerformanceDataMapper)
    private readonly mapper: MonthlyAggregatedMetricPerformanceDataMapper,
  ) {}

  async get(id: string): Promise<MonthlyAggregatedMetricEntity[]> {
    const data = await this.db.find(
      MonthlyAggregatedMetricEntity,
      { rm_id: id },
      { limit: 50 },
    );
    return data;
  }

  async search(
    options: SearchOptions<MonthlyAggregatedMetricEntity>,
  ): Promise<PaginatedMonthlyAggregatedMetricRecord> {
    const { filters = {}, orderBy, limit, offset } = options;
    const [data, totalRecords] = await this.db.findAndCount(
      MonthlyAggregatedMetricEntity,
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
      const endDate = new Date(
        d.month_id.getFullYear(),
        d.month_id.getMonth() + 1,
        0,
      );
      const startDate = d.month_id;
      return this.mapper.toRecord(startDate, endDate, d);
    });

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: records,
    };
  }
}
