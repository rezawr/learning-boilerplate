import { Module } from '@nestjs/common';
import { FundingHistoryDataMapper } from './adapters/external/thirdparty/gti-funding.mapper';
import { GtiFundingsRepository } from './adapters/external/thirdparty/gti-funding.repository';
import { GtiModule } from '../gti/gti.module';
import { FundingService } from './domain/funding.service';
import { ExchangeRateV1Controller } from './adapters/api/v1/exchange-rate.controller';
import { ExchangeRateApiV1Mapper } from './adapters/api/v1/exchange-rate.mapper';
import { ExchangeRateDataMapper } from './adapters/external/thirdparty/gti-exchange-rate.mapper';
import { ExchangeRateService } from './domain/exchange-rate.service';
import { GtiExchangeRateRepository } from './adapters/external/thirdparty/gti-exchange-rate.repository';
import { ExchangeRateCommand } from './domain/exchange-rate.command';
import { ExchangeRateHistoryDataMapper } from './adapters/api/v1/database/exchange-rate-history.mapper';
import { ExchangeRateHistoryRepository } from './adapters/api/v1/database/exchange-rate-history.repository';
import { ExchangeRateHistoryService } from './domain/exchange-rate-history.service';
import { ExchangeRateHistoryApiV1Mapper } from './adapters/api/v1/exchange-rate-history.mapper';

@Module({
  imports: [GtiModule],
  providers: [
    GtiFundingsRepository,
    FundingHistoryDataMapper,
    FundingService,

    GtiExchangeRateRepository,
    ExchangeRateDataMapper,
    ExchangeRateService,
    ExchangeRateApiV1Mapper,
    ExchangeRateCommand,
    ExchangeRateHistoryDataMapper,
    ExchangeRateHistoryRepository,
    ExchangeRateHistoryService,
    ExchangeRateHistoryApiV1Mapper,
  ],
  controllers: [ExchangeRateV1Controller],
  exports: [
    GtiFundingsRepository,
    FundingHistoryDataMapper,
    FundingService,

    GtiExchangeRateRepository,
    ExchangeRateDataMapper,
    ExchangeRateService,
    ExchangeRateApiV1Mapper,
    ExchangeRateCommand,
    ExchangeRateHistoryDataMapper,
    ExchangeRateHistoryRepository,
    ExchangeRateHistoryService,
    ExchangeRateHistoryApiV1Mapper,
  ],
})
export class FundingModule {}
