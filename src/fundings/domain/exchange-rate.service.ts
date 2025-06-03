import { Inject, Injectable } from '@nestjs/common';
import { ExchangeRateRecord } from './models/exchange-rate.model';
import { GtiExchangeRateRepository } from '../adapters/external/thirdparty/gti-exchange-rate.repository';
import { IExchangeRateRepository } from './exchange-rate.repository';
import { PinoLogger } from 'nestjs-pino';

interface IExchangeRateService {
  getRapydExchangeRate(
    sourceCurrency: string,
    targetCurrency: string,
  ): Promise<ExchangeRateRecord>;
}

@Injectable()
class ExchangeRateService implements IExchangeRateService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(GtiExchangeRateRepository)
    private readonly repo: IExchangeRateRepository,
  ) {}

  async getRapydExchangeRate(
    sourceCurrency: string = 'USD',
    targetCurrency: string = 'IDR',
  ): Promise<ExchangeRateRecord> {
    this.logger.info('Get Rapyd Exchange Rate');
    return await this.repo.getRapydExchangeRate(sourceCurrency, targetCurrency);
  }
}

export { ExchangeRateService, IExchangeRateService };
