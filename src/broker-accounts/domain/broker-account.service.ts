import { Injectable, Inject } from '@nestjs/common';
import { IBrokerAccountRepository } from './broker-account.repository';
import { AccountSummary } from './models/account-summary.model';
import { AlpacaRepository } from '../adapters/external/thirdparty/alpaca.repository';
import { PinoLogger } from 'nestjs-pino';

interface IBrokerAccountService {
  getAccountSummary(id: string): Promise<AccountSummary>;
}

@Injectable()
class BrokerAccountService implements IBrokerAccountService {
  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(AlpacaRepository)
    private readonly brokerRepo: IBrokerAccountRepository,
  ) {}

  getAccountSummary(id: string): Promise<AccountSummary> {
    this.logger.info('Retrieving account summary for user_id ' + id);
    return this.brokerRepo.getAccountSummary(id);
  }
}

export { BrokerAccountService, IBrokerAccountService };
