import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  CustomerAccountPerformance,
  checkAccountSummaryExistenceByStatus,
} from './models/customer.model';
import {
  IPortfolioService,
  PortfolioService,
} from 'src/portfolios/domain/portfolio.service';
import { CustomerService, ICustomerService } from './customer.service';

interface ICustomerAccountPerformance {
  getCustomerAccountPerformance(
    customerId: number,
  ): Promise<CustomerAccountPerformance | null>;
}
@Injectable()
class CustomerAccountPerformanceService implements ICustomerAccountPerformance {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(PortfolioService)
    private readonly portfolioService: IPortfolioService,
  ) {}

  async getCustomerAccountPerformance(
    customerId: number,
  ): Promise<CustomerAccountPerformance | null> {
    const customer = await this.customerService.getGtiCustomer(customerId);
    if (!customer) {
      throw new Error(`Customer not found for user_id ${customerId}`);
    }

    const accountStatus = customer.gtiCustomerPrincipal.record.accountStatus;
    const doesAccountSummaryExist =
      checkAccountSummaryExistenceByStatus(accountStatus);
    if (!doesAccountSummaryExist) {
      return null;
    }

    // Account Performance
    this.logger.info(
      `Retrieving Account Performance for user_id ${customerId}`,
    );
    const accountPerformance =
      await this.portfolioService.getAccountPerformance(customerId);

    this.logger.info(
      `Creating Customer Account Performance Domain instance for user_id ${customerId}`,
    );
    const customerAccountPerformance = new CustomerAccountPerformance({
      accountPerformance,
    });

    return customerAccountPerformance;
  }
}

export { CustomerAccountPerformanceService, ICustomerAccountPerformance };
