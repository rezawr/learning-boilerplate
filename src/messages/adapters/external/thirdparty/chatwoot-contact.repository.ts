import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import ChatwootClient from '@figuro/chatwoot-sdk';
import { IContactRepository } from 'src/messages/domain/messages.repository';
import axios, { AxiosError } from 'axios';
import {
  ChatwootConfig,
  GopulseConfig,
} from 'src/config/root/thirdparty.config';
import { ChatwootContactRecord } from 'src/messages/domain/models/contacts.model';
import { ChatwootContactMapper } from './chatwoot-contact.mapper';
import { ChatwootAgentMapper } from '../../database/chatwoot-agent.mapper';
import { BaseMessage } from './chatwoot-message.res';
import { ChatwootAgentRecord } from './chatwoot-agent.res';

@Injectable()
class ChatwootContactRepository implements IContactRepository {
  client: ChatwootClient;
  chatwootBaseUrl: string;
  chatwootWithCred: boolean;
  chatwootCred: 'include' | 'omit' | 'same-origin';
  chatwootToken: string;
  chatwootInboxId: number;
  chatwootAccountId: number;
  gopulseBaseUrl: string;

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(ChatwootContactMapper)
    private readonly mapper: ChatwootContactMapper,
    @Inject(ChatwootAgentMapper)
    private readonly agentMapper: ChatwootAgentMapper,
  ) {
    const chatwootConfig = this.getChatwootConfig();
    this.chatwootBaseUrl = chatwootConfig.base_url;
    this.chatwootWithCred = chatwootConfig.with_credentials;
    this.chatwootCred = chatwootConfig.credentials;
    this.chatwootToken = chatwootConfig.token;
    this.chatwootInboxId = chatwootConfig.inbox_id;
    this.chatwootAccountId = chatwootConfig.account_id;

    const gopulseConfig = this.getGopulseConfig();
    this.gopulseBaseUrl = gopulseConfig.base_url;

    const chatwootCfg = this.initChatwoot();
    this.client = chatwootCfg;
  }

  public async createContact(
    userId: number,
    name: string,
    email: string,
    phoneNumber: string,
    gotradeAccountNumber: string,
  ): Promise<ChatwootContactRecord> {
    this.logger.info('Received payload to create contact to chatwoot');
    const response = await this.client.contacts
      .create({
        accountId: this.chatwootAccountId,
        data: {
          inbox_id: this.chatwootInboxId,
          name: name,
          email: email,
          phone_number: phoneNumber.replace(/(?!^\+)\D/g, ''),
          identifier: userId.toString(),
          custom_attributes: {
            gopulse_user_url:
              this.gopulseBaseUrl + '/customers/detail?id=' + userId.toString(),
            gotrade_account_number: gotradeAccountNumber,
          },
        },
      })
      .then(resp => {
        return resp;
      })
      .catch((err: AxiosError) => {
        const errStr = JSON.stringify(err);
        const errJson = JSON.parse(errStr);
        this.logger.error(`error create contacts, error: ${errStr}`);

        // override the error message, because the axois error always returning generic error
        err.message = errJson.body.message;
        throw err;
      });

    const result = this.mapper.fromChatwootRecord(response);

    return result;
  }

  /**
   * Sending message is using endpoint directly instead of using SDK
   * because the SDK could not satisfied the flow is using WA messanger
   *
   */
  public async sendMessage(
    chatwootContactId: number,
    chatwootContactSourceId: string,
    message: string,
    chatwootRmId?: number,
    content?: {
      name: string;
      category: string;
      language: string;
      processed_params: any;
    },
  ): Promise<BaseMessage> {
    const headers = {
      Accept: 'application/json',
      api_access_token: this.chatwootToken,
    };

    const data = {
      inbox_id: this.chatwootInboxId,
      contact_id: chatwootContactId,
      source_id: chatwootContactSourceId,
      assignee_id: chatwootRmId,
      message: {
        content: message,
        template_params: content,
      },
    };
    this.logger.info(
      `request to send messages, request body ${JSON.stringify(data)}`,
    );

    const response = await axios
      .post<BaseMessage>(
        `${this.chatwootBaseUrl}/api/v1/accounts/${this.chatwootAccountId}/conversations`,
        data,
        {
          headers: headers,
        },
      )
      .then(resp => {
        return resp.data;
      })
      .catch((err: AxiosError) => {
        this.logger.error(`error send message, error: ${JSON.stringify(err)}`);
        throw err;
      });

    return response;
  }

  // Agents
  public async createAgent(
    email: string,
    name: string,
    role: 'agent' | 'administrator',
  ): Promise<ChatwootAgentRecord> {
    const response = await this.client.agents
      .create({
        accountId: this.chatwootAccountId,
        data: {
          email: email,
          name: name,
          role: role,
        },
      })
      .then(resp => {
        return resp;
      })
      .catch((err: AxiosError) => {
        this.logger.error(`error create agent, error: ${JSON.stringify(err)}`);
        throw err;
      });

    const result = this.agentMapper.fromChatwootAgentRecord(response);
    return result;
  }

  private initChatwoot(): ChatwootClient {
    return new ChatwootClient({
      config: {
        basePath: this.chatwootBaseUrl,
        with_credentials: this.chatwootWithCred,
        credentials: this.chatwootCred,
        token: this.chatwootToken,
      },
    });
  }

  private getChatwootConfig(): ChatwootConfig {
    const chatwootConfig = this.c.get<ChatwootConfig>('chatwoot');
    if (!chatwootConfig) throw new Error('Missing chatwoot configuration.');
    if (!chatwootConfig.base_url)
      throw new Error('Missing chatwoot base_url in configuration.');
    if (!chatwootConfig.with_credentials)
      throw new Error('Missing chatwoot with_credentials in configuration.');
    if (!chatwootConfig.credentials)
      throw new Error('Missing chatwoot credentials in configuration.');
    if (!chatwootConfig.token)
      throw new Error('Missing chatwoot token in configuration.');
    if (!chatwootConfig.inbox_id)
      throw new Error('Missing default chatwoot inbox id in configuration.');
    if (!chatwootConfig.account_id)
      throw new Error('Missing default chatwoot account id in configuration.');

    return chatwootConfig;
  }

  private getGopulseConfig(): GopulseConfig {
    const gopulseConfig = this.c.get<GopulseConfig>('gopulse');
    if (!gopulseConfig) throw new Error('Missing chatwoot configuration.');
    if (!gopulseConfig.base_url)
      throw new Error('Missing gopulse base_url in configuration.');

    return gopulseConfig;
  }
}

export { ChatwootContactRepository };
