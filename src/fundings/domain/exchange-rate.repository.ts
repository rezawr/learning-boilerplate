import { ExchangeRateRecord } from './models/exchange-rate.model';

interface IExchangeRateRepository {
  getRapydExchangeRate(
    sourceCurrency: string,
    targetCurrency: string,
  ): Promise<ExchangeRateRecord>;
}

export type { IExchangeRateRepository };
