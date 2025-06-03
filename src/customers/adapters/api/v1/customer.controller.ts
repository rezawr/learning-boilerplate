import { UseGuards, Controller, Inject, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PinoLogger } from 'nestjs-pino';
import { AuthorizationGuard } from 'src/authorization/authorization.guard';
import { Permissions } from 'src/authorization/permissions.decorator';
import {
  CustomerService,
  ICustomerService,
} from 'src/customers/domain/customer.service';
import { CustomerUserService } from 'src/users/domain/customer-user.service';

@UseGuards(AuthorizationGuard)
@ApiBearerAuth('jwt')
@ApiTags('Customers')
@Controller({ version: '1', path: 'customers' })
export class CustomerV1Controller {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(CustomerUserService)
    private readonly customerUserService: CustomerUserService,
  ) {}

  // Deprecate this
  @Permissions('read:rm_customers')
  @Get('customer_statuses')
  async getMainCustomerStatuses(): Promise<string[]> {
    this.logger.info('Get Main customer statuses');
    return await this.customerService.getMainCustomerClientStatuses();
  }

  @Permissions('read:rm_customers')
  @Get('statuses')
  async getMainCustomerClientStatuses(): Promise<string[]> {
    this.logger.info('Get Main customer client statuses');
    return await this.customerService.getMainCustomerClientStatuses();
  }

  @Permissions('read:rm_customers')
  @Get('account_statuses')
  async getGtiCustomerAccountStatuses(): Promise<string[]> {
    this.logger.info('Get GTI customer account statuses');
    return await this.customerService.getGtiCustomerAccountStatuses();
  }
}
