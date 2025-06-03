import { Module, forwardRef } from '@nestjs/common';
import { UserDataMapper } from './adapters/database/user.mapper';
import { UserApiV1Mapper } from './adapters/api/v1/user.mapper';
import { UserRepository } from './adapters/database/user.repository';
import { UserService } from './domain/user.service';
import { UserV1Controller } from './adapters/api/v1/user.controller';
import { ManagerRmRepository } from './adapters/database/manager-rm.repository';
import { RmApiV1Mapper } from './adapters/api/v1/rm.mapper';
import { RmV1Controller } from './adapters/api/v1/rm.controller';
import { ManagerV1Controller } from './adapters/api/v1/manager.controller';
import { Auth0UserV1Controller } from './adapters/api/v1/auth0-user.controller';
import { CustomerUserRepository } from './adapters/database/customer-user.repository';
import { RmService } from './domain/rm.service';
import { ManagerApiV1Mapper } from './adapters/api/v1/manager.mapper';
import { ManagerService } from './domain/manager.service';
import { CustomersModule } from '../customers/customers.module';
import { BrokerAccountModule } from '../broker-accounts/broker-account.module';
import { PortfoliosModule } from '../portfolios/portfolios.module';
import { GtiModule } from '../gti/gti.module';
import { FundingModule } from '../fundings/funding.module';
import { RolesModule } from '../roles/roles.module';
import { PerformancesModule } from '../performances/performances.module';
import { NotesModule } from '../notes/notes.module';
import { Auth0Module } from '../auth0/auth0.module';
import { Auth0UserRepository } from './adapters/external/thirdparty/auth0-user.repository';
import { Auth0UserMapper } from './adapters/external/thirdparty/auth0-role.mapper';
import { GtiRmRepository } from './adapters/external/thirdparty/gti-rm.repository';
import { GtiRmMapper } from './adapters/external/thirdparty/gti-rm.mapper';
import { CustomerUserDataMapper } from './adapters/database/customer-user.mapper';
import { CustomerUserService } from './domain/customer-user.service';
import { CustomerUserHistoryRepository } from './adapters/database/customer-user-history.repository';
import { CustomerUserHistoryDataMapper } from './adapters/database/customer-user-history.mapper';
import { CustomerUserHistoryService } from './domain/customer-user-history.service';
import { CallLogsModule } from 'src/call-logs/call-logs.module';
import { CustomerUserCommand } from 'src/customers/domain/customer-user.command';

@Module({
  imports: [
    forwardRef(() => NotesModule),
    forwardRef(() => CustomersModule),
    forwardRef(() => CallLogsModule),
    PerformancesModule,
    BrokerAccountModule,
    PortfoliosModule,
    GtiModule,
    FundingModule,
    RolesModule,
    Auth0Module,
  ],
  providers: [
    UserDataMapper,
    UserApiV1Mapper,
    UserRepository,
    UserService,
    RmService,
    CustomerUserRepository,
    CustomerUserDataMapper,
    CustomerUserService,
    CustomerUserCommand,
    CustomerUserHistoryRepository,
    CustomerUserHistoryDataMapper,
    CustomerUserHistoryService,
    ManagerRmRepository,
    ManagerService,
    ManagerApiV1Mapper,
    RmApiV1Mapper,
    Auth0UserRepository,
    Auth0UserMapper,
    GtiRmRepository,
    GtiRmMapper,
  ],
  controllers: [
    Auth0UserV1Controller,
    UserV1Controller,
    RmV1Controller,
    ManagerV1Controller,
  ],
  exports: [
    UserDataMapper,
    UserApiV1Mapper,
    UserRepository,
    UserService,
    RmService,
    CustomerUserRepository,
    CustomerUserDataMapper,
    CustomerUserService,
    CustomerUserCommand,
    CustomerUserHistoryRepository,
    CustomerUserHistoryDataMapper,
    CustomerUserHistoryService,
    ManagerRmRepository,
    ManagerService,
    ManagerApiV1Mapper,
    RmApiV1Mapper,
    Auth0UserRepository,
    Auth0UserMapper,
    GtiRmRepository,
    GtiRmMapper,
  ],
})
export class UsersModule {}
