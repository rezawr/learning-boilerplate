import { AccountPerformancePrincipal } from './models/account-performance.model';
import { Portfolio } from './models/portfolio.model';

interface IPortfolioRepository {
  getAccountSummary(userId: number): Promise<Portfolio>;
  getAccountPerformance(userId: number): Promise<AccountPerformancePrincipal>;
}

export type { IPortfolioRepository };
