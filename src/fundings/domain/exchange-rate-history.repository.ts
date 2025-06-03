import {
  ExchangeRateHistoryRecord,
  PaginatedExchangeRateHistoryRecords,
} from './models/exchange-rate-history.model';

interface IExchangeRateHistoryRepository {
  search(
    limit?: number,
    offset?: number,
    filters?: any,
    orderBy?: any,
  ): Promise<PaginatedExchangeRateHistoryRecords>;

  get(dateId: Date): Promise<ExchangeRateHistoryRecord | null>;

  upsert(record: ExchangeRateHistoryRecord): Promise<ExchangeRateHistoryRecord>;

  delete(dateId: Date): Promise<void>;
}

export type { IExchangeRateHistoryRepository };
