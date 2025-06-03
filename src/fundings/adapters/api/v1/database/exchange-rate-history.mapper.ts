import { Injectable } from '@nestjs/common';
import { Temporal } from '@js-temporal/polyfill';
import { ExchangeRateHistoryEntity } from './entities/main/exchange-rate-history.entity';
import {
  ExchangeRateHistoryPrincipal,
  ExchangeRateHistoryRecord,
} from 'src/fundings/domain/models/exchange-rate-history.model';

@Injectable()
export class ExchangeRateHistoryDataMapper {
  constructor() {}

  fromRecord(domain: ExchangeRateHistoryRecord): ExchangeRateHistoryEntity {
    const entity = new ExchangeRateHistoryEntity();
    entity.dateId = new Date(domain.dateId.toString());
    entity.gotradeExchangeRate = +domain.gotradeExchangeRate;
    entity.sourceCurrency = domain.sourceCurrency;
    entity.targetCurrency = domain.targetCurrency;
    return entity;
  }

  toRecord(data: ExchangeRateHistoryEntity): ExchangeRateHistoryRecord {
    const date = data.dateId.toISOString().split('T')[0];

    return new ExchangeRateHistoryRecord(
      Temporal.PlainDate.from(date),
      data.sourceCurrency,
      data.targetCurrency,
      data.gotradeExchangeRate,
    );
  }
  toPrincipal(data: ExchangeRateHistoryEntity): ExchangeRateHistoryPrincipal {
    return new ExchangeRateHistoryPrincipal(data.id, this.toRecord(data));
  }
}
