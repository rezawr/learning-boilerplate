import { Module, forwardRef } from '@nestjs/common';
import { GtiCustomerDataMapper } from './adapters/database/gti/customer.mapper';
import { CustomerApiV1Mapper } from './adapters/api/v1/customer.mapper';
import { GtiCustomerRepository } from './adapters/database/gti/customer.repository';
import { CustomerService } from './domain/customer.service';
import { KycDataMapper } from './adapters/database/gti/kyc.mapper';
import { BrokerAccountModule } from '../broker-accounts/broker-account.module';
import { GtiModule } from '../gti/gti.module';
import { PortfoliosModule } from '../portfolios/portfolios.module';
import { FundingModule } from '../fundings/funding.module';
import { LabelDataMapper } from './adapters/database/gti/label.mapper';
import { MainCustomerDataMapper } from './adapters/database/main/customer.mapper';
import { MainCustomerRepository } from './adapters/database/main/customer.repository';
import { StatusLogModule } from 'src/customer-status-logs/status-log.module';
import { CallLogsModule } from 'src/call-logs/call-logs.module';
import { CustomerV1Controller } from './adapters/api/v1/customer.controller';
import { CustomerProfileAndKycService } from './domain/customer-profile-kyc.service';
import { CustomerFundingService } from './domain/customer-funding.service';
import { CustomerEquityService } from './domain/customer-equity.service';
import { CustomerAccountPerformanceService } from './domain/customer-account-performance.service';
import { UsersModule } from 'src/users/users.module';
import { LabelRepository } from './adapters/database/gti/label.repository';
import { LeadsPriorityTeamRepository } from './adapters/database/redshift/leads-priority-team.repository';
import { LeadsPriorityTeamDataMapper } from './adapters/database/redshift/leads-priority-team.mapper';
import { LeadsRetentionTeamRepository } from './adapters/database/redshift/leads-retention-team.repository';
import { LeadsRetentionTeamDataMapper } from './adapters/database/redshift/leads-retention-team.mapper';
import { CustomerUserCommand } from './domain/customer-user.command';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    BrokerAccountModule,
    GtiModule,
    PortfoliosModule,
    FundingModule,
    StatusLogModule,
    CallLogsModule,
  ],
  providers: [
    GtiCustomerDataMapper,
    CustomerApiV1Mapper,
    GtiCustomerRepository,
    MainCustomerDataMapper,
    MainCustomerRepository,
    CustomerService,
    KycDataMapper,
    LabelDataMapper,
    CustomerProfileAndKycService,
    CustomerFundingService,
    CustomerEquityService,
    CustomerAccountPerformanceService,
    LabelRepository,
    LeadsPriorityTeamRepository,
    LeadsPriorityTeamDataMapper,
    LeadsRetentionTeamRepository,
    LeadsRetentionTeamDataMapper,
    CustomerUserCommand,
  ],
  exports: [
    GtiCustomerDataMapper,
    CustomerApiV1Mapper,
    GtiCustomerRepository,
    MainCustomerDataMapper,
    MainCustomerRepository,
    CustomerService,
    KycDataMapper,
    LabelDataMapper,
    CustomerProfileAndKycService,
    CustomerFundingService,
    CustomerEquityService,
    CustomerAccountPerformanceService,
    LabelRepository,
    LeadsPriorityTeamRepository,
    LeadsPriorityTeamDataMapper,
    LeadsRetentionTeamRepository,
    LeadsRetentionTeamDataMapper,
    CustomerUserCommand,
  ],
  controllers: [CustomerV1Controller],
})
export class CustomersModule {}
