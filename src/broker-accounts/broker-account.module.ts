import { Module } from '@nestjs/common';
import { AlpacaDataMapper } from './adapters/external/thirdparty/alpaca.mapper';
import { AlpacaRepository } from './adapters/external/thirdparty/alpaca.repository';
import { BrokerAccountService } from './domain/broker-account.service';

@Module({
  providers: [BrokerAccountService, AlpacaRepository, AlpacaDataMapper],
  controllers: [],
  exports: [BrokerAccountService, AlpacaRepository, AlpacaDataMapper],
})
export class BrokerAccountModule {}
