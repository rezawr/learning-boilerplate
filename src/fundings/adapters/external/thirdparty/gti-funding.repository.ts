import { Injectable, Inject } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { FundingHistory } from 'src/fundings/domain/models/funding.model';
import { GtiRepository } from 'src/gti/adapters/external/thirdparty/gti.repository';
import { FundingHistoryDataMapper } from './gti-funding.mapper';
import { IFundingRepository } from 'src/fundings/domain/funding.repository';
import { ConfigService } from '@nestjs/config';
import { GtiConfig } from 'src/config/root/thirdparty.config';
import { CURRENCY } from 'src/common/currency';

@Injectable()
export class GtiFundingsRepository implements IFundingRepository {
  gtiBaseUrl: string = '';

  constructor(
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(GtiRepository)
    private readonly gtiRepo: GtiRepository,
    @Inject(FundingHistoryDataMapper)
    private readonly fundingHistoryDataMapper: FundingHistoryDataMapper,
  ) {
    const gtiConfig = this.getGtiConfig();
    this.gtiBaseUrl = gtiConfig.base_url;
  }

  public async getFundingsHistory(userId: number): Promise<FundingHistory> {
    const token = await this.getGtiApiToken();
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    };
    const data = {
      user_id: userId,
    };

    const fundingHistories = await axios
      .get(`${this.gtiBaseUrl}/api/pulseUsers-getFundingHistory`, {
        headers,
        params: data,
      })
      .then(response => {
        const fundingsHistoryResponse = response.data;

        const usdFundingHistoryPrincipal =
          this.fundingHistoryDataMapper.toPrincipal(
            userId,
            fundingsHistoryResponse,
            CURRENCY.USD,
          );

        const idrFundingHistoryPrincipal =
          this.fundingHistoryDataMapper.toPrincipal(
            userId,
            fundingsHistoryResponse,
            CURRENCY.IDR,
          );

        return [usdFundingHistoryPrincipal, idrFundingHistoryPrincipal];
      })
      .catch((error: AxiosError) => {
        throw error;
      });

    const fundingHistory = new FundingHistory(
      fundingHistories[0],
      fundingHistories[1],
    );

    return fundingHistory;
  }

  private getGtiConfig(): GtiConfig {
    const gtiConfig = this.c.get<GtiConfig>('gti');
    if (!gtiConfig) throw new Error('Missing gti configuration.');
    if (!gtiConfig.base_url)
      throw new Error('Missing gti base_url in configuration.');
    return gtiConfig;
  }

  private async getGtiApiToken(): Promise<string> {
    return await this.gtiRepo.getToken();
  }
}
