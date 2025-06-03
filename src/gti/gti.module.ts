import { Module } from '@nestjs/common';
import { GtiMapper } from './adapters/external/thirdparty/gti.mapper';
import { GtiRepository } from './adapters/external/thirdparty/gti.repository';

@Module({
  providers: [GtiMapper, GtiRepository],
  controllers: [],
  exports: [GtiMapper, GtiRepository],
})
export class GtiModule {}
