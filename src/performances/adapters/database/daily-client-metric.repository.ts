import { EntityManager } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Inject, Injectable } from '@nestjs/common';
import { contexts } from 'src/constants';
import { IDailyClientMetricRepository } from 'src/performances/domain/daily-client-metric-performance.repository';
import { DailyClientMetricPerformanceDataMapper } from './daily-client-metric-performance.mapper';
import { DailyClientMetricEntity } from './entities/redshift/daily-client-metric.entity';
import { SearchOptions } from 'src/common/utils.repository';
import { PaginatedDailyClientMetricRecord } from 'src/performances/domain/models/client-metric-performance.model';

@Injectable()
export class DailyClientMetricRepository
  implements IDailyClientMetricRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(DailyClientMetricPerformanceDataMapper)
    private readonly mapper: DailyClientMetricPerformanceDataMapper,
  ) {}

  async get(id: string): Promise<DailyClientMetricEntity[]> {
    const data = await this.db.find(
      DailyClientMetricEntity,
      { rm_id: id },
      { limit: 50 },
    );
    return data;
  }

  async search(
    options: SearchOptions<DailyClientMetricEntity>,
  ): Promise<PaginatedDailyClientMetricRecord> {
    const { filters = {}, orderBy, limit, offset } = options;
    const [data, totalRecords] = await this.db.findAndCount(
      DailyClientMetricEntity,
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
}
