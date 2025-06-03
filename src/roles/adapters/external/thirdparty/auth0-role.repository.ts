import { Inject, Injectable } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { IThirdPartyRoleRepository } from 'src/roles/domain/role.repository';
import { RolePrincipal } from 'src/roles/domain/models/role.model';
import {
  Auth0RoleRes,
  Auth0PermissionRes,
  ResourceServerRes,
} from './auth0-role.res';
import { PermissionAuth0Mapper, Auth0RoleMapper } from './auth0-role.mapper';
import { PermissionRecord } from 'src/roles/domain/models/permission.model';
import { Auth0Repository } from 'src/auth0/adapters/external/thirdparty/auth0.repository';

@Injectable()
export class Auth0RoleRepository implements IThirdPartyRoleRepository {
  auth0Domain: string;
  auth0GopulseApiId: string;

  constructor(
    @Inject(Auth0Repository)
    private readonly auth0Repository: Auth0Repository,
    @Inject(Auth0RoleMapper)
    private readonly roleDataMapper: Auth0RoleMapper,
    @Inject(PermissionAuth0Mapper)
    private readonly permissionDataMapper: PermissionAuth0Mapper,
  ) {
    this.auth0Domain = this.auth0Repository.getDomain();
    this.auth0GopulseApiId = this.auth0Repository.getGopulseApiId();
  }

  async getRole(roleId: string): Promise<RolePrincipal> {
    const url = `https://${this.auth0Domain}/api/v2/roles/${roleId}`;

    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        return this.roleDataMapper.auth0RoleResponseToPrincipal(
          response.data.id,
          response.data,
        );
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to get a role with ${roleId}. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async getRoles(): Promise<RolePrincipal[]> {
    const url = `https://${this.auth0Domain}/api/v2/roles`;

    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        const roles: Auth0RoleRes[] = response.data;

        return roles.map(role => {
          return this.roleDataMapper.auth0RoleResponseToPrincipal(
            role.id,
            role,
          );
        });
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to get all roles. ${JSON.stringify(error.response.data)}`,
        );
      });
  }

  async getUserRoles(userId: string): Promise<RolePrincipal[]> {
    const url = `https://${this.auth0Domain}/api/v2/users/${userId}/roles`;

    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        const roles: Auth0RoleRes[] = response.data;

        return roles.map(role => {
          return this.roleDataMapper.auth0RoleResponseToPrincipal(
            role.id,
            role,
          );
        });
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to get role for user ${userId}. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async assignRole(userId: string, roleId: string): Promise<void> {
    const url = `https://${this.auth0Domain}/api/v2/users/${userId}/roles`;

    const data = {
      roles: [roleId],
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
          `Failed to assign role to user. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async getUserPermissions(userId: string): Promise<PermissionRecord[]> {
    const url = `https://${this.auth0Domain}/api/v2/users/${userId}/permissions`;
    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        const permissions: Auth0PermissionRes[] = response.data;

        return permissions.map(permission => {
          return this.permissionDataMapper.auth0PermissionResponseToRecord(
            permission,
          );
        });
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to get permission to user. ${JSON.stringify(
            error.response.data,
          )}`,
        );
      });
  }

  async getResourceServer(apiId: string): Promise<ResourceServerRes> {
    const url = `https://${this.auth0Domain}/api/v2/resource-servers/${apiId}`;
    return axios
      .get(url, {
        headers: await this.getHeaders(),
      })
      .then(response => {
        const data: ResourceServerRes = response.data;
        return data;
      })
      .catch(error => {
        throw new AxiosError(
          `Failed to get API Permissions. ${JSON.stringify(
            error.response.data.response.data,
          )}`,
        );
      });
  }

  async getAllPermissions(): Promise<string[]> {
    const response: ResourceServerRes = await this.getResourceServer(
      this.auth0GopulseApiId,
    );
    const permissions = response.scopes.map(scope => scope.value);

    return permissions;
  }

  private async getToken(): Promise<string> {
    return await this.auth0Repository.getToken();
  }

  private async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getToken();

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }
}
