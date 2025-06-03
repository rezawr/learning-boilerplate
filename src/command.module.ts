import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Module } from '@nestjs/common';
import { MigrationModule } from './infra/migration.module';
import { FundingModule } from './fundings/funding.module';
import { GtiModule } from './gti/gti.module';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [
    MigrationModule,
    MikroOrmModule.forMiddleware(),
    ConfigModule,

    GtiModule,
    FundingModule,
    CustomersModule,
    UsersModule,
  ],
  providers: [],
})
export class CommandModule {}
