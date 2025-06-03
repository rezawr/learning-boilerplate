import { Injectable, Inject } from '@nestjs/common';
import { PortfolioRepository } from '../adapters/external/thirdparty/gti-portfolio.repository';
import { Portfolio } from './models/portfolio.model';
import { IPortfolioRepository } from './portfolio.repository';
import { AccountPerformancePrincipal } from './models/account-performance.model';
import { PinoLogger } from 'nestjs-pino';

interface IPortfolioService {
  getAccountPerformance(userId: number): Promise<AccountPerformancePrincipal>;

  getAccountSummary(userId: number): Promise<Portfolio>;
}

@Injectable()
class PortfolioService implements IPortfolioService {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(PortfolioRepository) private readonly repo: IPortfolioRepository,
  ) {}

  async getAccountPerformance(
    userId: number,
  ): Promise<AccountPerformancePrincipal> {
    this.logger.info('Retrieving account performance for user_id ' + userId);
    return this.repo.getAccountPerformance(userId);
  }

  async getAccountSummary(userId: number): Promise<Portfolio> {
    this.logger.info('Retrieving account summary for user_id ' + userId);
    return this.repo.getAccountSummary(userId);
  }
}

export { PortfolioService, IPortfolioService };
