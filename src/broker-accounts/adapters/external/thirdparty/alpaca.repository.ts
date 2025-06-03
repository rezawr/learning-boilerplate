import { Injectable, Inject } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { IBrokerAccountRepository } from 'src/broker-accounts/domain/broker-account.repository';
import { AlpacaAccountSummaryRes } from './alpaca.res';
import { AccountSummary } from 'src/broker-accounts/domain/models/account-summary.model';
import { AlpacaDataMapper } from './alpaca.mapper';
import { ConfigService } from '@nestjs/config';
import { AlpacaConfig } from 'src/config/root/thirdparty.config';

@Injectable()
class AlpacaRepository implements IBrokerAccountRepository {
  alpacaBaseUrl: string;
  alpacaClientId: string;
  alpacaSecret: string;

  constructor(
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(AlpacaDataMapper)
    private readonly mapper: AlpacaDataMapper,
  ) {
    const alpacaConfig = this.getAlpacaConfig();
    this.alpacaBaseUrl = alpacaConfig.base_url;
    this.alpacaClientId = alpacaConfig.client_id;
    this.alpacaSecret = alpacaConfig.secret;
  }

  private getAlpacaConfig(): AlpacaConfig {
    const alpacaConfig = this.c.get<AlpacaConfig>('alpaca');

    if (!alpacaConfig) throw new Error('Missing alpacaConfig configuration.');
    if (!alpacaConfig.base_url)
      throw new Error('Missing alpacaConfig base_url in configuration.');
    if (!alpacaConfig.client_id)
      throw new Error('Missing alpaca client_id in configuration.');
    if (!alpacaConfig.secret)
      throw new Error('Missing alpaca secret in configuration.');

    return alpacaConfig;
  }

  async getAccountSummary(alpacaAccountId: string): Promise<AccountSummary> {
    if (!alpacaAccountId) throw new Error('Alpaca Account Id is required');

    return axios
      .get<AlpacaAccountSummaryRes>(
        `${this.alpacaBaseUrl}/v1/trading/accounts/${alpacaAccountId}/account`,
        {
          auth: {
            username: this.alpacaClientId,
            password: this.alpacaSecret,
          },
        },
      )
      .then(response => {
        return this.mapper.toDomain(response.data);
      })
      .catch((error: AxiosError) => {
        throw error;
      });
  }
}

export { AlpacaRepository };
