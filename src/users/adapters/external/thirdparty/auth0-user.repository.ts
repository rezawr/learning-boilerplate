import { Inject, Injectable } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { PinoLogger } from 'nestjs-pino';
import { Auth0Repository } from 'src/auth0/adapters/external/thirdparty/auth0.repository';
import {
  Auth0ChangePasswordEmailRes,
  Auth0UserRes,
} from 'src/users/adapters/external/thirdparty/auth0-user.res';
import { UserRecord } from 'src/users/domain/models/user.model';
import { Auth0UserMapper } from './auth0-role.mapper';

@Injectable()
export class Auth0UserRepository {
  auth0Domain: string = '';
  auth0GopulseApplicationClientId: string = '';
  auth0DbConnectionName: string = '';

  constructor(
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(Auth0Repository)
    private readonly auth0Repository: Auth0Repository,
    @Inject(Auth0UserMapper)
    private readonly auth0UserDataMapper: Auth0UserMapper,
  ) {
    this.auth0Domain = this.auth0Repository.getDomain();
    this.auth0GopulseApplicationClientId =
      this.auth0Repository.getGopulseApplicationClientId();
    this.auth0DbConnectionName =
      this.auth0Repository.getAuth0DbConnectionName();
  }

  async getUsers(): Promise<Auth0UserRes[]> {
    const url = `https://${this.auth0Domain}/api/v2/users`;
    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        return response.data;
      })
      .catch(error => {
        this.logger.error(
          `Failed to get Users in Auth0. ${JSON.stringify(
            error.response.data,
          )}`,
        );
        throw new Error(
          `Failed to fetch Auth0 user. ${JSON.stringify(error.response.data)}`,
        );
      });
  }

  async getGotradeUsers(): Promise<UserRecord[]> {
    const users = await this.getUsers();
    const nonBlockedUsers = users.filter(user => {
      return user.blocked === false || user.blocked === undefined;
    });
    return nonBlockedUsers.map(user => {
      // (TODO): Currently hardcoded the isDarkMode value to false
      const userPrincipal =
        this.auth0UserDataMapper.auth0UserResponseToRecord(user);
      return userPrincipal;
    });
  }

  async getUsersByEmail(email: string): Promise<Auth0UserRes[]> {
    const cleanedEmail = email.replace('+', '%2B');
    const url = `https://${this.auth0Domain}/api/v2/users-by-email?email=${cleanedEmail}`;

    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        return response.data;
      })
      .catch(error => {
        this.logger.error(
          error,
          `Failed to get users by email ${email} in Auth0.`,
        );
        throw new AxiosError(
          `Failed to create User ${email} in Auth0. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async createUser(email: string): Promise<Auth0UserRes> {
    const url = `https://${this.auth0Domain}/api/v2/users`;
    const fakePassword = 'DontCareThisPassword123$%^';

    const data = {
      email: email,
      connection: this.auth0DbConnectionName,
      password: fakePassword,
      verify_email: false,
    };

    return axios
      .post(url, data, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        return response.data;
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to create User ${email} in Auth0. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async createChangePasswordEmail(
    email: string,
  ): Promise<Auth0ChangePasswordEmailRes> {
    const url = `https://${this.auth0Domain}/dbconnections/change_password`;

    const data = {
      client_id: this.auth0GopulseApplicationClientId,
      connection: this.auth0DbConnectionName,
      email: email,
    };

    return axios
      .post(url, data, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        return {
          message: response.data,
          status: response.status,
        };
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to create password change ticket for email ${email}. ${JSON.stringify(
            error,
          )}`,
        );
      });
  }

  private async getAuth0ApiToken(): Promise<string> {
    return await this.auth0Repository.getToken();
  }

  private async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getAuth0ApiToken();

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }
}
