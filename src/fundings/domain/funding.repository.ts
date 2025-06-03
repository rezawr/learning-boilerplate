import { FundingHistory } from './models/funding.model';

interface IFundingRepository {
  getFundingsHistory(userId: number): Promise<FundingHistory>;
}

export type { IFundingRepository };
