import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { WhatsappConfig } from 'src/config/root/thirdparty.config';
import { IWhatsappMessageTemplateRepository } from 'src/messages/domain/messages.repository';
import { TemplateComponent } from './whatsapp-message.req';
import axios, { AxiosError } from 'axios';
import {
  MessageTemplate,
  MessageTemplatePagination,
} from './whatsapp-message.res';
import {
  Category,
  Language,
} from '../../database/entities/main/whatsapp-message-template.entity';

@Injectable()
class WhatsappMessageTemplateRepository
  implements IWhatsappMessageTemplateRepository
{
  whatsappBaseUrl: string;
  whatsappVersion: string;
  whatsappBusinessId: number;
  whatsappBearerToken: string;

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ConfigService)
    private readonly c: ConfigService,
  ) {
    const waConfig = this.getWhatsappConfig();
    this.whatsappBaseUrl = waConfig.base_url;
    this.whatsappVersion = waConfig.api_version;
    this.whatsappBearerToken = waConfig.bearer_token;
    this.whatsappBusinessId = waConfig.business_account_id;
  }

  async createWhatsappTemplate(
    name: string,
    category: Category,
    language: Language,
    templateComponent: TemplateComponent[],
    allowCategoryChange?: boolean,
  ): Promise<MessageTemplate> {
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${this.whatsappBearerToken}`,
    };

    const data = {
      name: name,
      category: category,
      language: language,
      components: templateComponent,
      allow_category_change: allowCategoryChange ?? true,
    };
    this.logger.info(
      `request to create whatsapp template, request body ${JSON.stringify(
        data,
      )}`,
    );

    const response = await axios
      .post<MessageTemplate>(
        `${this.whatsappBaseUrl}/${this.whatsappVersion}/${this.whatsappBusinessId}/message_templates`,
        data,
        {
          headers: headers,
        },
      )
      .then(resp => {
        this.logger.info(
          `success create the whatsapp template, response: ${JSON.stringify(
            resp.data,
          )}`,
        );
        return resp.data;
      })
      .catch((err: AxiosError) => {
        this.logger.error(
          `error create whatsapp template, error: ${JSON.stringify(
            err.response?.data,
          )}`,
        );
        throw err;
      });

    return response;
  }

  async getWhatsappTemplate(
    whatsappMessageTemplateName?: string,
  ): Promise<MessageTemplate> {
    const headers = {
      Accept: 'application/json',
      Authorization: `Bearer ${this.whatsappBearerToken}`,
    };

    let filter: string = '';
    if (whatsappMessageTemplateName) {
      filter = `&name=${whatsappMessageTemplateName}`;
    }

    const response = await axios
      .get<MessageTemplatePagination>(
        `${this.whatsappBaseUrl}/${this.whatsappVersion}/${this.whatsappBusinessId}/message_templates?fields=name,category,status${filter}`,
        {
          headers: headers,
        },
      )
      .then(resp => {
        this.logger.info(
          `success get the whatsapp template, response: ${JSON.stringify(
            resp.data,
          )}`,
        );

        return resp.data;
      })
      .catch((err: AxiosError) => {
        this.logger.error(
          `error get whatsapp template, error: ${JSON.stringify(
            err.response?.data,
          )}`,
        );
        throw err;
      });

    const templates = response.data || [];
    const matchedTemplate = templates.find(
      template => template.name === whatsappMessageTemplateName,
    );
    if (!matchedTemplate) {
      throw new Error(
        `No template matching name '${whatsappMessageTemplateName}' found.`,
      );
    }

    return {
      id: matchedTemplate.id,
      name: matchedTemplate.name,
      category: matchedTemplate.category,
      status: matchedTemplate.status,
    };
  }

  private getWhatsappConfig(): WhatsappConfig {
    const waConfig = this.c.get<WhatsappConfig>('whatsapp');
    if (!waConfig) throw new Error('Missing whatsapp configuration.');
    if (!waConfig.bearer_token)
      throw new Error('Missing whatsapp bearer token in configuration.');
    if (!waConfig.business_account_id)
      throw new Error('Missing whatsapp business account id in configuration.');
    if (!waConfig.base_url)
      throw new Error('Missing whatsapp business base url in configuration.');
    if (!waConfig.api_version)
      throw new Error('Missing whatsapp api version id in configuration.');

    return waConfig;
  }
}

export { WhatsappMessageTemplateRepository };
