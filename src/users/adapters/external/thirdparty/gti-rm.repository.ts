import { Injectable, Inject } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { GtiRepository } from 'src/gti/adapters/external/thirdparty/gti.repository';
import { ConfigService } from '@nestjs/config';
import { GtiConfig } from 'src/config/root/thirdparty.config';
import { File } from '@nest-lab/fastify-multer';
import * as FormData from 'form-data';
import { GtiRmMapper } from './gti-rm.mapper';
import { RmImageRecord } from 'src/users/domain/models/user.model';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';

interface RmAssignmentsDto {
  rm_assignments: RmClientsDto[];
}

interface RmClientsDto {
  rm_id: string;
  client_ids: number[];
}

interface RemovedClientIdsDto {
  removeRmForUserIds: number[];
}

@Injectable()
export class GtiRmRepository {
  gtiBaseUrl: string = '';

  constructor(
    @Inject(ConfigService)
    private readonly c: ConfigService,
    @Inject(GtiRepository)
    private readonly gtiRepo: GtiRepository,
    @Inject(GtiRmMapper)
    private readonly mapper: GtiRmMapper,
  ) {
    const gtiConfig = this.getGtiConfig();
    this.gtiBaseUrl = gtiConfig.base_url;
  }

  public async uploadImage(
    rmId: string,
    filename: string,
    image: File,
  ): Promise<RmImageRecord> {
    const token = await this.getGtiApiToken();
    const headers = {
      'Content-Type': 'multipart/form-data',
      Authorization: `Bearer ${token}`,
    };

    const data = new FormData();
    data.append('rm_id', rmId);

    if (filename == 'background_image') {
      data.append('background_image_file', image.buffer, {
        filename: image.originalname,
      });
    }
    if (filename == 'homecard_image') {
      data.append('homecard_image_file', image.buffer, {
        filename: image.originalname,
      });
    }

    return axios
      .post(`${this.gtiBaseUrl}/api/rm/uploadImage`, data, {
        headers,
      })
      .then(response => {
        return this.mapper.uploadImageResponseToRecord(response.data);
      })
      .catch((error: AxiosError) => {
        throw error;
      });
  }

  public async cacheRmInGti(
    userId: string,
    name: string,
    ctaUrl: string,
  ): Promise<boolean> {
    const token = await this.getGtiApiToken();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const data = {
      rm_id: userId,
      rm_name: name,
      cta_url: ctaUrl,
    };

    return axios
      .post(`${this.gtiBaseUrl}/api/rm/create`, data, {
        headers,
      })
      .then(response => {
        const addedToCache = response.data.addedToCache;
        return addedToCache;
      })
      .catch((error: AxiosError) => {
        throw error;
      });
  }

  public async updateUsersRm(
    records: CustomerRmAssignmentRecord[],
  ): Promise<boolean> {
    const token = await this.getGtiApiToken();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const data = this.mapper.mapToRmAssignmentsDto(records);

    return axios
      .post(`${this.gtiBaseUrl}/api/rm/updateUsersRm`, data, {
        headers,
      })
      .then(response => {
        const result = response.data.updateRmSuccesses;
        return result;
      })
      .catch((error: AxiosError) => {
        throw error;
      });
  }

  public async removeUsersRm(clientIds: number[]): Promise<boolean> {
    const token = await this.getGtiApiToken();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const data: RemovedClientIdsDto = {
      removeRmForUserIds: clientIds,
    };

    return axios
      .post(`${this.gtiBaseUrl}/api/rm/removeUsersRm`, data, {
        headers,
      })
      .then(response => {
        const result = response.data.updateRmSuccesses;
        return result;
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

export { RmAssignmentsDto, RmClientsDto };
