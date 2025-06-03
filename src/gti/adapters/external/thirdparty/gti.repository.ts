import { Inject, Injectable } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { GtiAuthTokenResponse } from './gti.res';
import { GtiMapper } from './gti.mapper';
import { GtiAuthTokenRecord } from 'src/gti/domain/models/gti.model';
import { ConfigService } from '@nestjs/config';
import { GtiConfig } from 'src/config/root/thirdparty.config';
import { PinoLogger } from 'nestjs-pino';
import Redis from 'ioredis';
import { redis } from 'src/constants';

@Injectable()
export class GtiRepository {
  readonly GTI_API_TOKEN_CACHE_KEY: string = 'GTI_API_TOKEN';
  readonly GTI_API_TOKEN_CACHE_EXPIRATION_IN_SECOND: number = 604800; // 7 days expiration

  gtiBaseUrl: string;
  gtiClientId: string;
  gtiSecret: string;

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(GtiMapper)
    private readonly mapper: GtiMapper,
    @Inject(redis.REDIS)
    private readonly cache: Redis,
  ) {
    const gtiConfig = this.getGtiConfig();
    this.gtiBaseUrl = gtiConfig.base_url;
    this.gtiClientId = gtiConfig.client_id;
    this.gtiSecret = gtiConfig.secret;
  }

  private getGtiConfig(): GtiConfig {
    const gtiConfig = this.c.get<GtiConfig>('gti');
    if (!gtiConfig) throw new Error('Missing gti configuration.');
    if (!gtiConfig.base_url)
      throw new Error('Missing gti base_url in configuration.');
    if (!gtiConfig.client_id)
      throw new Error('Missing gti client_id in configuration.');
    if (!gtiConfig.secret)
      throw new Error('Missing gti secret in configuration.');
    return gtiConfig;
  }

  public async getToken(): Promise<string> {
    this.logger.info('Getting GTI API token.');
    let token;

    token = (await this.cache.get(this.GTI_API_TOKEN_CACHE_KEY)) ?? null;

    if (!token) {
      this.logger.info(
        'GTI API token not found in cache. Generate and set token',
      );
      const tokenRecord = await this.generateToken();
      token = tokenRecord.accessToken;

      await this.setToken(token);
    }

    return token;
  }

  public async generateToken(): Promise<GtiAuthTokenRecord> {
    return axios
      .post<GtiAuthTokenResponse>(
        `${this.gtiBaseUrl}/oauth/token`,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.gtiClientId,
          client_secret: this.gtiSecret,
          scope: '*',
        }),
      )
      .then(response => {
        return this.mapper.toRecord(response.data);
      })
      .catch((error: AxiosError) => {
        throw error;
      });
  }

  public async setToken(value: string): Promise<string> {
    this.logger.info('Setting GTI API token.');
    return await this.cache.set(
      this.GTI_API_TOKEN_CACHE_KEY,
      value,
      'EX',
      this.GTI_API_TOKEN_CACHE_EXPIRATION_IN_SECOND,
    );
  }
}
