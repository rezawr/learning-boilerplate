import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  CustomerEquity,
  checkAccountSummaryExistenceByStatus,
} from './models/customer.model';
import {
  IPortfolioService,
  PortfolioService,
} from 'src/portfolios/domain/portfolio.service';
import { CustomerService, ICustomerService } from './customer.service';

interface ICustomerEquity {
  getCustomerEquity(customerId: number): Promise<CustomerEquity | null>;
}
@Injectable()
class CustomerEquityService implements ICustomerEquity {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerService)
    private readonly customerService: ICustomerService,
    @Inject(PortfolioService)
    private readonly portfolioService: IPortfolioService,
  ) {}

  async getCustomerEquity(customerId: number): Promise<CustomerEquity | null> {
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

    // GTI Account Summary
    this.logger.info(
      `Retrieving GTI Account Summary for user_id ${customerId}`,
    );
    const accountSummary = await this.portfolioService.getAccountSummary(
      customerId,
    );

    this.logger.info(
      `Creating Customer Equity Domain instance for user_id ${customerId}`,
    );
    const customerEquity = new CustomerEquity({
      cashUsd: accountSummary.portfolioPrincipal.record.cashUsd,
      cashIdr: accountSummary.portfolioPrincipal.record.cashIdr,
      equityUsd: accountSummary.portfolioPrincipal.record.equityUsd,
      equityIdr: accountSummary.portfolioPrincipal.record.equityIdr,
      returnUsd: accountSummary.portfolioPrincipal.record.returnUsd,
      returnIdr: accountSummary.portfolioPrincipal.record.returnIdr,
    });

    return customerEquity;
  }
}

export { CustomerEquityService, ICustomerEquity };
