import { Command, CommandRunner } from 'nest-commander';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import {
  CustomerUserService,
  ICustomerUserService,
} from 'src/users/domain/customer-user.service';

@Injectable()
@Command({
  name: 'update-customer-user-from-redshift',
  description: 'Update Customer User from Redshift tables',
})
export class CustomerUserCommand extends CommandRunner {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(CustomerUserService)
    private readonly customerUserService: ICustomerUserService,
  ) {
    super();
  }

  async run(): Promise<void> {
    this.logger.info('Update Customer User from Redshift tables');
    const res =
      await this.customerUserService.updateCustomerUserDataFromRedshift();

    this.logger.info(
      'Done updating Customer User from Redshift tables with respones',
      res,
    );
  }
}
