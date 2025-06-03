import { Temporal } from '@js-temporal/polyfill';

class ExchangeRateHistoryRecord {
  constructor(
    readonly dateId: Temporal.PlainDate,
    readonly sourceCurrency: string,
    readonly targetCurrency: string,
    readonly gotradeExchangeRate: number,
  ) {}
}

class ExchangeRateHistoryPrincipal {
  constructor(
    readonly id: string,
    readonly record: ExchangeRateHistoryRecord,
  ) {}
}

class PaginatedExchangeRateHistoryRecords {
  constructor(
    readonly pageNumber: number,
    readonly pageSize: number,
    readonly totalPages: number,
    readonly totalRecords: number,
    readonly data: ExchangeRateHistoryRecord[],
  ) {}
}

export {
  ExchangeRateHistoryRecord,
  ExchangeRateHistoryPrincipal,
  PaginatedExchangeRateHistoryRecords,
};
