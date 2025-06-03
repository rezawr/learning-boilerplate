import { Injectable } from '@nestjs/common';
import { Auth0UserRes } from './auth0-user.res';
import { USER_STATUS, UserRecord } from 'src/users/domain/models/user.model';

@Injectable()
export class Auth0UserMapper {
  auth0UserResponseToRecord(data: Auth0UserRes): UserRecord {
    const isDarkMode = false;
    return new UserRecord(
      data.name,
      data.given_name,
      data.family_name,
      data.email,
      data.blocked === false ? USER_STATUS.ACTIVE : USER_STATUS.BLOCKED,
      isDarkMode,
    );
  }
}
