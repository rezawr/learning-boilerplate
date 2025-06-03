import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { CustomerProfileAndKyc } from './models/customer.model';
import { IMainCustomerRepository } from './main-customer.repository';
import { IGtiCustomerRepository } from './gti-customer.repository';
import { GtiCustomerRepository } from '../adapters/database/gti/customer.repository';
import { MainCustomerRepository } from '../adapters/database/main/customer.repository';

interface ICustomerProfileAndKyc {
  getCustomerProfileAndKyc(
    customerId: number,
  ): Promise<CustomerProfileAndKyc | null>;
}
@Injectable()
class CustomerProfileAndKycService implements ICustomerProfileAndKyc {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(GtiCustomerRepository)
    private readonly gtiCustomerRepo: IGtiCustomerRepository,
    @Inject(MainCustomerRepository)
    private readonly mainCustomerRepo: IMainCustomerRepository,
  ) {}

  async getCustomerProfileAndKyc(
    customerId: number,
  ): Promise<CustomerProfileAndKyc | null> {
    this.logger.info(`Retrieving customer with id ${customerId}`);
    const customerDomain = await this.gtiCustomerRepo.get(customerId);

    if (!customerDomain) return null;

    const kycPrincipal = customerDomain.kycPrincipal || null;
    const gtiCustomerPrincipal = customerDomain.gtiCustomerPrincipal;
    const labelsPrincipal = customerDomain.labelsPrincipal || null;

    this.logger.info(`Getting Main Customer for user_id ${customerId}`);
    const mainCustomerPrincipal = await this.mainCustomerRepo.get(customerId);

    this.logger.info(
      `Creating Customer Profile and KYC Domain instance for user_id ${customerId}`,
    );
    const customerProfileAndKyc = new CustomerProfileAndKyc({
      gtiCustomerPrincipal,
      mainCustomerPrincipal,
      kycPrincipal,
      labelsPrincipal,
    });

    return customerProfileAndKyc;
  }
}

export { CustomerProfileAndKycService, ICustomerProfileAndKyc };
