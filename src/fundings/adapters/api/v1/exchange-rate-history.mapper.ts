import { Injectable } from '@nestjs/common';
import { ExchangeRateHistoryRes } from './dto/exchange-rate.res';
import { ExchangeRateHistoryRecord } from 'src/fundings/domain/models/exchange-rate-history.model';

@Injectable()
export class ExchangeRateHistoryApiV1Mapper {
  toRes(record: ExchangeRateHistoryRecord): ExchangeRateHistoryRes {
    return {
      date_id: new Date(record.dateId.toString()),
      source_currency: record.sourceCurrency,
      target_currency: record.targetCurrency,
      rate: +record.gotradeExchangeRate,
    };
  }
}
