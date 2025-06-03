import { Module } from '@nestjs/common';
import {
  AccountPerformanceDataMapper,
  PortfolioDataMapper,
} from './adapters/external/thirdparty/gti-portfolio.mapper';
import { PortfolioRepository } from './adapters/external/thirdparty/gti-portfolio.repository';
import { PortfolioService } from './domain/portfolio.service';
import { GtiModule } from '../gti/gti.module';

@Module({
  imports: [GtiModule],
  providers: [
    PortfolioRepository,
    PortfolioDataMapper,
    AccountPerformanceDataMapper,
    PortfolioService,
  ],
  exports: [
    PortfolioRepository,
    PortfolioDataMapper,
    AccountPerformanceDataMapper,
    PortfolioService,
  ],
  controllers: [],
})
export class PortfoliosModule {}
