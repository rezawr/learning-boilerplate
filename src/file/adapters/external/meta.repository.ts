import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { WhatsappConfig } from 'src/config/root/thirdparty.config';
import { CreateSessionRes, UploadFileRes } from './meta.res';
import { createSessionReq } from './meta.req';
import axios, { AxiosError } from 'axios';
import * as FormData from 'form-data';
import { File } from '@nest-lab/fastify-multer';

@Injectable()
export class MetaRepository {
  whatsappBaseUrl: string;
  whatsappVersion: string;
  whatsappApplicationId: string;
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
    this.whatsappApplicationId = waConfig.application_id;
  }

  async uploadFile(file: File): Promise<UploadFileRes> {
    if (!file.size) throw new Error('size is not available on file');
    const sessionData: createSessionReq = {
      file_type: file.mimetype,
      file_length: file.size,
      access_token: this.whatsappBearerToken,
    };
    const session = await this.createSession(sessionData);
    const sessionId = session.id;

    const headers = {
      Authorization: `OAuth ${this.whatsappBearerToken}`,
      'Content-Type': 'multipart/form-data',
      file_offset: 0,
    };

    const formData = new FormData();
    formData.append('data-binary', file.buffer, {
      filename: file.originalname,
    });
    this.logger.info(
      `request to upload image to meta, request session ${sessionId} form data ${JSON.stringify(
        formData,
      )}`,
    );

    const response = await axios
      .post<UploadFileRes>(
        `${this.whatsappBaseUrl}${this.whatsappVersion}/${sessionId}`,
        formData,
        {
          headers: headers,
        },
      )
      .then(resp => {
        return {
          h: resp.data.h,
        };
      })
      .catch((err: AxiosError) => {
        this.logger.error(
          `error upload file, error: ${JSON.stringify(err.response?.data)}`,
        );
        throw err;
      });

    return response;
  }

  async createSession(data: createSessionReq): Promise<CreateSessionRes> {
    this.logger.info(
      `request to create upload session to meta, request body ${JSON.stringify(
        data,
      )}`,
    );

    const response = await axios
      .post<CreateSessionRes>(
        `${this.whatsappBaseUrl}/${this.whatsappVersion}/${this.whatsappApplicationId}/uploads`,
        data,
      )
      .then(resp => {
        return {
          id: resp.data.id,
        };
      })
      .catch((err: AxiosError) => {
        this.logger.error(
          `error create upload session, error: ${JSON.stringify(
            err.response?.data,
          )}`,
        );
        throw err;
      });

    return response;
  }

  private getWhatsappConfig(): WhatsappConfig {
    const waConfig = this.c.get<WhatsappConfig>('whatsapp');
    if (!waConfig) throw new Error('Missing whatsapp configuration.');
    if (!waConfig.bearer_token)
      throw new Error('Missing whatsapp bearer token in configuration.');
    if (!waConfig.application_id)
      throw new Error('Missing whatsapp application id in configuration.');
    if (!waConfig.base_url)
      throw new Error('Missing whatsapp base url in configuration.');
    if (!waConfig.api_version)
      throw new Error('Missing whatsapp api version id in configuration.');

    return waConfig;
  }
}
