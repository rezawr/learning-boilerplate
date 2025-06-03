import { Inject, Injectable } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { GtiRepository } from 'src/gti/adapters/external/thirdparty/gti.repository';
import { AccountPerformancePrincipal } from 'src/portfolios/domain/models/account-performance.model';
import { Portfolio } from 'src/portfolios/domain/models/portfolio.model';
import { IPortfolioRepository } from 'src/portfolios/domain/portfolio.repository';
import {
  PortfolioDataMapper,
  AccountPerformanceDataMapper,
} from './gti-portfolio.mapper';
import { ConfigService } from '@nestjs/config';
import { GtiConfig } from 'src/config/root/thirdparty.config';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
class PortfolioRepository implements IPortfolioRepository {
  gtiBaseUrl: string = '';

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(GtiRepository)
    private readonly gtiRepo: GtiRepository,
    @Inject(PortfolioDataMapper)
    private readonly portfolioMapper: PortfolioDataMapper,
    @Inject(AccountPerformanceDataMapper)
    private readonly accountPerformanceDataMapper: AccountPerformanceDataMapper,
  ) {
    const gtiConfig = this.getGtiConfig();
    this.gtiBaseUrl = gtiConfig.base_url;
  }

  public async getAccountSummary(userId: number): Promise<Portfolio> {
    const token = await this.getGtiApiToken();
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    };
    const data = {
      user_id: userId,
    };

    return axios
      .get(`${this.gtiBaseUrl}/api/pulseUsers-getUserAccountSummary`, {
        headers,
        params: data,
      })
      .then(response => {
        const accountSummaryResponse = response.data.accountSummary;

        const portfolioDomain = this.portfolioMapper.toDomain(
          accountSummaryResponse,
        );

        return portfolioDomain;
      })
      .catch((error: AxiosError) => {
        this.logger.error(error);
        throw error;
      });
  }

  public async getAccountPerformance(
    userId: number,
  ): Promise<AccountPerformancePrincipal> {
    const token = await this.getGtiApiToken();
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    };
    const data = {
      user_id: userId,
    };

    return axios
      .get(`${this.gtiBaseUrl}/api/pulseUsers-getUserAccountPerformance`, {
        headers,
        params: data,
      })
      .then(response => {
        const accountPerformanceResponse = response.data;

        const accountPerformancePrincipal =
          this.accountPerformanceDataMapper.toPrincipal(
            accountPerformanceResponse,
          );

        return accountPerformancePrincipal;
      })
      .catch((error: AxiosError) => {
        this.logger.error(error);
        throw error;
      });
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

export { PortfolioRepository };
