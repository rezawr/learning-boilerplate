import { Injectable, Inject } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { GtiRepository } from 'src/gti/adapters/external/thirdparty/gti.repository';
import { ConfigService } from '@nestjs/config';
import { GtiConfig } from 'src/config/root/thirdparty.config';
import { ExchangeRateDataMapper } from './gti-exchange-rate.mapper';
import { ExchangeRateRecord } from 'src/fundings/domain/models/exchange-rate.model';
import { IExchangeRateRepository } from 'src/fundings/domain/exchange-rate.repository';

@Injectable()
export class GtiExchangeRateRepository implements IExchangeRateRepository {
  gtiBaseUrl: string;

  constructor(
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(GtiRepository)
    private readonly gtiRepo: GtiRepository,
    @Inject(ExchangeRateDataMapper)
    private readonly exchangeRateDataMapper: ExchangeRateDataMapper,
  ) {
    const gtiConfig = this.getGtiConfig();
    this.gtiBaseUrl = gtiConfig.base_url;
  }

  public async getRapydExchangeRate(
    sourceCurrency: string,
    targetCurrency: string,
  ): Promise<ExchangeRateRecord> {
    const token = await this.getGtiApiToken();
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // Swap the source and target due to the pulseUsers-getRapydExchangeRate API where baseCurrency is the target_currency and  quoteCurrency is the source_currency
    const data = {
      source_currency: targetCurrency,
      target_currency: sourceCurrency,
    };

    return axios
      .get(`${this.gtiBaseUrl}/api/pulseUsers-getRapydExchangeRate`, {
        headers,
        params: data,
      })
      .then(response => {
        const exchangeRateResponse = response.data;
        return this.exchangeRateDataMapper.toRecord(exchangeRateResponse);
      })
      .catch((error: AxiosError) => {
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
