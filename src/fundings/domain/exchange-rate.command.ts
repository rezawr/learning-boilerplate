import { Command, CommandRunner } from 'nest-commander';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  ExchangeRateHistoryService,
  IExchangeRateHistoryService,
} from './exchange-rate-history.service';

@Injectable()
@Command({ name: 'exchange-rate', description: 'Get and store exchange rate' })
export class ExchangeRateCommand extends CommandRunner {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ExchangeRateHistoryService)
    private readonly exchangeRateHistoryService: IExchangeRateHistoryService,
  ) {
    super();
  }

  async run(): Promise<void> {
    this.logger.info('Get and store exchange rate');
    const $exchangeRate = await this.exchangeRateHistoryService.create(
      'USD',
      'IDR',
    );

    this.logger.info($exchangeRate);
  }
}
