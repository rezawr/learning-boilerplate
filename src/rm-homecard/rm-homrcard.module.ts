import { Module } from '@nestjs/common';
import { RmHomecardV1Cotroller } from './adapters/api/v1/rm-homecard.controller';
import { UsersModule } from 'src/users/users.module';
import { RmHomecardApiV1Mapper } from './adapters/api/v1/rm-homecard.mapper';
import { RmHomecardService } from './domain/rm-homecard.service';
import { CustomersModule } from 'src/customers/customers.module';

@Module({
  imports: [UsersModule, CustomersModule],
  providers: [RmHomecardApiV1Mapper, RmHomecardService],
  exports: [RmHomecardApiV1Mapper, RmHomecardService],
  controllers: [RmHomecardV1Cotroller],
})
export class RmHomecardModule {}
