import { Inject, Injectable } from '@nestjs/common';
import { FundingHistory } from './models/funding.model';
import { IFundingRepository } from './funding.repository';
import { GtiFundingsRepository } from '../adapters/external/thirdparty/gti-funding.repository';

interface IFundingsService {
  getFundingsHistory(userId: number): Promise<FundingHistory>;
}

@Injectable()
class FundingService implements IFundingsService {
  constructor(
    @Inject(GtiFundingsRepository) private readonly repo: IFundingRepository,
  ) {}

  async getFundingsHistory(userId: number): Promise<FundingHistory> {
    return await this.repo.getFundingsHistory(userId);
  }
}

export { FundingService, IFundingsService };
