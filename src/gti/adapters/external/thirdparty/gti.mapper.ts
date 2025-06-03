import { Injectable } from '@nestjs/common';
import { GtiAuthTokenResponse } from './gti.res';
import { GtiAuthTokenRecord } from 'src/gti/domain/models/gti.model';

@Injectable()
export class GtiMapper {
  toRecord(data: GtiAuthTokenResponse): GtiAuthTokenRecord {
    return new GtiAuthTokenRecord(
      data.token_type,
      data.expires_in,
      data.access_token,
    );
  }
}
