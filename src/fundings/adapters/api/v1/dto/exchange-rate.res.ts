class ExchangeRateRes {
  readonly source_currency!: string;
  readonly target_currency!: string;
  readonly rate!: number;
}

class ExchangeRateHistoryRes {
  readonly date_id!: Date;
  readonly source_currency!: string;
  readonly target_currency!: string;
  readonly rate!: number;
}

class PaginatedExchangeRateHistoryRes {
  readonly page_number!: number;
  readonly page_size!: number;
  readonly total_pages!: number;
  readonly total_records!: number;
  readonly data!: ExchangeRateHistoryRes[];
}

export {
  ExchangeRateRes,
  ExchangeRateHistoryRes,
  PaginatedExchangeRateHistoryRes,
};
