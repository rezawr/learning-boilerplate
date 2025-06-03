import { Inject, Injectable } from '@nestjs/common';
import { ExchangeRateHistoryRepository } from '../adapters/api/v1/database/exchange-rate-history.repository';
import { IExchangeRateHistoryRepository } from './exchange-rate-history.repository';
import {
  ExchangeRateService,
  IExchangeRateService,
} from './exchange-rate.service';
import {
  ExchangeRateHistoryRecord,
  PaginatedExchangeRateHistoryRecords,
} from './models/exchange-rate-history.model';
import { Temporal } from '@js-temporal/polyfill';
import { PinoLogger } from 'nestjs-pino';

interface IExchangeRateHistoryService {
  create(
    sourceCurrency: string,
    targetCurrency: string,
  ): Promise<ExchangeRateHistoryRecord>;

  list(options: any): Promise<PaginatedExchangeRateHistoryRecords>;
}

@Injectable()
class ExchangeRateHistoryService implements IExchangeRateHistoryService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ExchangeRateHistoryRepository)
    private readonly repo: IExchangeRateHistoryRepository,
    @Inject(ExchangeRateService)
    private readonly exchangeRateService: IExchangeRateService,
  ) {}

  async create(
    sourceCurrency: string = 'IDR',
    targetCurrency: string = 'USD',
  ): Promise<ExchangeRateHistoryRecord> {
    const dateId = Temporal.Now.plainDateISO();
    const exchangeRate = await this.exchangeRateService.getRapydExchangeRate(
      sourceCurrency,
      targetCurrency,
    );
    const newRecord = new ExchangeRateHistoryRecord(
      dateId,
      sourceCurrency,
      targetCurrency,
      +exchangeRate.markedUpExchangeRate,
    );

    this.logger.info(`Upsert Rapyd Exchange Rate History`);
    const exchangeRateHistory = await this.repo.upsert(newRecord);
    return exchangeRateHistory;
  }

  async list(options: any): Promise<PaginatedExchangeRateHistoryRecords> {
    const { limit, offset, filters = {}, orderBy } = options;
    return this.repo.search(limit, offset, filters, orderBy);
  }
}

export { ExchangeRateHistoryService, IExchangeRateHistoryService };
