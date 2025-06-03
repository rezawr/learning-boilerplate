import { Injectable } from '@nestjs/common';
import { ExchangeRateRes } from './dto/exchange-rate.res';
import { ExchangeRateRecord } from 'src/fundings/domain/models/exchange-rate.model';

@Injectable()
export class ExchangeRateApiV1Mapper {
  toRes(record: ExchangeRateRecord): ExchangeRateRes {
    return {
      source_currency: record.sellCurrency,
      target_currency: record.buyCurrency,
      rate: +record.markedUpExchangeRate,
    };
  }
}
