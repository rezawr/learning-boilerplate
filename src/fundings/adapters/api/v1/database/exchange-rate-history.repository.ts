import { EntityManager, RequestContext } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Inject, Injectable } from '@nestjs/common';
import { contexts } from 'src/constants';
import { IExchangeRateHistoryRepository } from 'src/fundings/domain/exchange-rate-history.repository';
import { ExchangeRateHistoryDataMapper } from './exchange-rate-history.mapper';
import {
  ExchangeRateHistoryRecord,
  PaginatedExchangeRateHistoryRecords,
} from 'src/fundings/domain/models/exchange-rate-history.model';
import { ExchangeRateHistoryEntity } from './entities/main/exchange-rate-history.entity';

@Injectable()
export class ExchangeRateHistoryRepository
  implements IExchangeRateHistoryRepository
{
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(ExchangeRateHistoryDataMapper)
    private readonly mapper: ExchangeRateHistoryDataMapper,
  ) {}

  async search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedExchangeRateHistoryRecords> {
    const [data, totalRecords] = await this.db.findAndCount(
      ExchangeRateHistoryEntity,
      filters ?? {},
      {
        limit,
        offset,
        orderBy,
      },
    );

    const pageNumber = offset && limit ? offset / limit + 1 : 1;
    const pageSize = data.length;
    const totalPages = limit ? Math.ceil(totalRecords / limit) : 1;
    const records = data.map(val => this.mapper.toRecord(val));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: records,
    };
  }

  async get(dateId: Date): Promise<ExchangeRateHistoryRecord | null> {
    const exchangeRateHistory = await this.db.findOne(
      ExchangeRateHistoryEntity,
      { dateId },
    );
    if (exchangeRateHistory == null) return null;
    return this.mapper.toRecord(exchangeRateHistory);
  }

  async upsert(
    record: ExchangeRateHistoryRecord,
  ): Promise<ExchangeRateHistoryRecord> {
    const data = this.mapper.fromRecord(record);

    RequestContext.create(this.db, async () => {
      this.db.upsert(ExchangeRateHistoryEntity, data, {
        onConflictFields: ['dateId'],
        onConflictExcludeFields: ['id'],
        onConflictAction: 'merge',
      });
      await this.db.flush();
    });

    return record;
  }

  async delete(dateId: Date): Promise<void> {
    const exchangeRateHistory = await this.db.findOne(
      ExchangeRateHistoryEntity,
      { dateId },
    );
    if (exchangeRateHistory == null)
      throw new Error('Exchange Rate History not found');
    await this.db.remove(exchangeRateHistory).flush();
  }
}
