import { Inject, Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { Auth0Config } from 'src/config/root/thirdparty.config';
import Redis from 'ioredis';
import { redis } from 'src/constants';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class Auth0Repository {
  readonly AUTH0_API_TOKEN_CACHE_KEY: string = 'AUTH0_API_TOKEN';
  readonly AUTHO_API_TOKEN_CACHE_EXPIRATION_IN_SECOND: number = 604800; // 7 days expiration

  auth0Domain: string;
  auth0ApiClientId: string;
  auth0ApiClientSecret: string;
  auth0SystemApiAudience: string;
  gopulseApplicationClientId: string;
  gopulseApplicationSecret: string;
  gopulseApiId: string;
  gopulseApiAudience: string;
  auth0DbConnectionName: string;

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(redis.REDIS)
    private readonly cache: Redis,
  ) {
    const auth0Config = this.getAuth0Config();
    this.auth0Domain = auth0Config.domain;
    this.auth0ApiClientId = auth0Config.api_client_id;
    this.auth0ApiClientSecret = auth0Config.api_client_secret;
    this.auth0SystemApiAudience = auth0Config.auth0_system_api_audience;
    this.gopulseApplicationClientId = auth0Config.gopulse_application_client_id;
    this.gopulseApplicationSecret = auth0Config.gopulse_application_secret;
    this.gopulseApiId = auth0Config.gopulse_api_id;
    this.gopulseApiAudience = auth0Config.gopulse_api_audience;
    this.auth0DbConnectionName = auth0Config.db_connection_name;
  }

  private getAuth0Config(): Auth0Config {
    const auth0Config = this.c.get<Auth0Config>('auth0');

    if (!auth0Config) throw new Error('Missing auth0 configuration.');
    if (!auth0Config.domain)
      throw new Error('Missing auth0 domain in configuration.');
    if (!auth0Config.api_client_id)
      throw new Error('Missing auth0 api_client_id in configuration.');
    if (!auth0Config.api_client_secret)
      throw new Error('Missing auth0 api_client_secret in configuration.');
    if (!auth0Config.auth0_system_api_audience)
      throw new Error(
        'Missing auth0 auth0_system_api_audience in configuration.',
      );
    if (!auth0Config.gopulse_application_client_id)
      throw new Error(
        'Missing auth0 gopulse_application_client_id in configuration.',
      );
    if (!auth0Config.gopulse_application_secret)
      throw new Error(
        'Missing auth0 gopulse_application_secret in configuration.',
      );
    if (!auth0Config.gopulse_api_id)
      throw new Error('Missing auth0 gopulse_api_id in configuration.');
    if (!auth0Config.gopulse_api_audience)
      throw new Error('Missing auth0 gopulse_api_audience in configuration.');
    if (!auth0Config.db_connection_name)
      throw new Error('Missing auth0 db_connection_name in configuration.');

    return auth0Config;
  }

  public getDomain(): string {
    return this.auth0Domain;
  }

  public getGopulseApiId(): string {
    return this.gopulseApiId;
  }

  public getGopulseApplicationClientId(): string {
    return this.gopulseApplicationClientId;
  }

  public getAuth0DbConnectionName(): string {
    return this.auth0DbConnectionName;
  }

  public async getToken(): Promise<string> {
    this.logger.info('Getting Auth0 Management API token.');
    let token;

    token = (await this.cache.get(this.AUTH0_API_TOKEN_CACHE_KEY)) ?? null;

    if (!token) {
      this.logger.info(
        'Auth0 Management API token not found in cache. Generate and set token',
      );
      token = await this.generateToken();
      await this.setToken(token);
    }

    return token;
  }

  public async generateToken(): Promise<string> {
    this.logger.info('Generating Auth0 Management API token.');
    const url = `https://${this.auth0Domain}/oauth/token`;

    return axios
      .post(
        url,
        {
          client_id: this.auth0ApiClientId,
          client_secret: this.auth0ApiClientSecret,
          audience: this.auth0SystemApiAudience,
          grant_type: 'client_credentials',
        },
        {
          headers: { 'Content-Type': 'application/json' },
        },
      )
      .then(response => {
        return response.data.access_token;
      })
      .catch(error => {
        throw new Error(
          `Failed to fetch Auth0 Management API token. ${JSON.stringify(
            error,
          )}`,
        );
      });
  }

  public async setToken(value: string): Promise<string> {
    this.logger.info('Setting Auth0 Management API token.');
    return await this.cache.set(
      this.AUTH0_API_TOKEN_CACHE_KEY,
      value,
      'EX',
      this.AUTHO_API_TOKEN_CACHE_EXPIRATION_IN_SECOND,
    );
  }

  // Note: Need to enable the grant_type = "password" for that client_id
  public async getUserAccessToken(
    username: string,
    password: string,
  ): Promise<string> {
    this.logger.setContext(
      `${Auth0Repository.name} - ${this.getUserAccessToken.name}`,
    );
    this.logger.info('Get User Access token.');
    const url = `https://${this.auth0Domain}/oauth/token`;

    return axios
      .post(
        url,
        {
          client_id: this.gopulseApplicationClientId,
          client_secret: this.gopulseApplicationSecret,
          audience: this.gopulseApiAudience,
          grant_type: 'password',
          username: username,
          password: password,
          scope: 'openid profile email',
        },
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        },
      )
      .then(response => {
        return response.data.access_token;
      })
      .catch(error => {
        throw new Error(
          `Failed to fetch User Access token. ${JSON.stringify(error)}`,
        );
      });
  }

  public async getInternalAccessToken(
    client_id: string,
    client_secret: string,
    audience: string,
    grant_type: string,
  ): Promise<any> {
    this.logger.setContext(
      `${Auth0Repository.name} - ${this.getInternalAccessToken.name}`,
    );
    this.logger.info('Get Internal machine Access token.');

    const url = `https://${this.auth0Domain}/oauth/token`;
    return axios
      .post(
        url,
        {
          client_id: client_id,
          client_secret: client_secret,
          audience: audience,
          grant_type: grant_type,
        },
        {
          headers: { 'Content-Type': 'application/json' },
        },
      )
      .then(response => {
        return response.data;
      })
      .catch(error => {
        throw new Error(
          `Failed to fetch Auth0 Management API token. ${JSON.stringify(
            error,
          )}`,
        );
      });
  }
}
