import { EntityManager } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Inject, Injectable } from '@nestjs/common';
import { contexts } from 'src/constants';
import { WeeklyOutputMetricEntity } from './entities/redshift/weekly-output-metric.entity';
import {
  IWeeklyOutputMetricRepository,
  SearchOptions,
} from 'src/performances/domain/weekly-output-metric-performance.repository';
import { WeeklyOutputMetricPerformanceDataMapper } from './weekly-output-metric-performance.mapper';
import { PaginatedGenericOutputMetricDetailsRecord } from 'src/performances/domain/models/output-metric-performance.model';

@Injectable()
export class WeeklyOutputMetricRepository
  implements IWeeklyOutputMetricRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(WeeklyOutputMetricPerformanceDataMapper)
    private readonly mapper: WeeklyOutputMetricPerformanceDataMapper,
  ) {}

  async search<T extends keyof WeeklyOutputMetricEntity>(
    options: SearchOptions<T>,
  ): Promise<PaginatedGenericOutputMetricDetailsRecord> {
    const { filters = {}, orderBy, limit, offset, fields } = options;
    const [data, totalRecords] = await this.db.findAndCount(
      WeeklyOutputMetricEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
      },
    );

    const pageNumber = offset && limit ? offset / limit + 1 : 1;
    const pageSize = data.length;
    const totalPages = limit ? Math.ceil(totalRecords / limit) : 1;

    const records = data.map(d => {
      const startDate = d.week_id;
      const endDate = new Date(d.week_id.getTime());
      endDate.setDate(d.week_id.getDate() + 7);
      return this.mapper.toRecord(d, startDate, endDate);
    });

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      records: records,
    };
  }

  async getLatestWeekId(): Promise<Date | null> {
    try {
      const results = await this.db.find(
        WeeklyOutputMetricEntity,
        {},
        {
          orderBy: { week_id: 'DESC' },
          limit: 1,
          fields: ['week_id'],
        },
      );

      if (results.length > 0) return results[0].week_id;

      return null;
    } catch (error) {
      console.error('Error getting latest week ID:', error);
      throw error;
    }
  }
}
