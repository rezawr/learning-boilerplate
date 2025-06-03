import { Injectable } from '@nestjs/common';
import { RapydExchangeRateRes } from './gti-exchange-rate.res';
import { ExchangeRateRecord } from 'src/fundings/domain/models/exchange-rate.model';

@Injectable()
class ExchangeRateDataMapper {
  toRecord(data: RapydExchangeRateRes): ExchangeRateRecord {
    const exchangeRateData = data.exchangeRate;
    // Because the repository has done the swapping of the source and target due to the pulseUsers-getRapydExchangeRate API where baseCurrency is the target_currency and  quoteCurrency is the source_currency
    // So we are swapping the buy_currency and sell_currency here too
    return new ExchangeRateRecord(
      exchangeRateData.buy_currency,
      exchangeRateData.sell_currency,
      +exchangeRateData.exchange_rate,
      +exchangeRateData.fee_spread_rate,
      +exchangeRateData.rate,
    );
  }
}

export { ExchangeRateDataMapper };
