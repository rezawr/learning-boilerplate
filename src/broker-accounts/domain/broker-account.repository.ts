import { AccountSummary } from './models/account-summary.model';

interface IBrokerAccountRepository {
  getAccountSummary(id: string): Promise<AccountSummary>;
}

export type { IBrokerAccountRepository };
