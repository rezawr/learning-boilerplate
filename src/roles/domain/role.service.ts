import { Inject, Injectable } from '@nestjs/common';
import { RolePrincipal } from './models/role.model';
import { IThirdPartyRoleRepository } from './role.repository';
import { Auth0RoleRepository } from '../adapters/external/thirdparty/auth0-role.repository';
import { PermissionRecord } from './models/permission.model';

interface IRoleService {
  getRole(roleId: string): Promise<RolePrincipal>;

  list(): Promise<RolePrincipal[]>;

  assignRole(userId: string, roleId: string): Promise<void>;

  getUserRoles(userId: string): Promise<RolePrincipal[]>;

  getUserPermissions(userId: string): Promise<PermissionRecord[]>;

  getAllPermissions(): Promise<string[]>;
}

@Injectable()
class RoleService implements IRoleService {
  constructor(
    @Inject(Auth0RoleRepository)
    private readonly repo: IThirdPartyRoleRepository,
  ) {}

  async getRole(roleId: string): Promise<RolePrincipal> {
    return await this.repo.getRole(roleId);
  }

  async list(): Promise<RolePrincipal[]> {
    const roles = await this.repo.getRoles();
    return roles;
  }

  async getUserRoles(userId: string): Promise<RolePrincipal[]> {
    return await this.repo.getUserRoles(userId);
  }

  async assignRole(userId: string, roleId: string): Promise<void> {
    await this.repo.assignRole(userId, roleId);
  }

  async getUserPermissions(userId: string): Promise<PermissionRecord[]> {
    return await this.repo.getUserPermissions(userId);
  }

  async getAllPermissions(): Promise<string[]> {
    const permissions = await this.repo.getAllPermissions();
    return permissions;
  }
}

export { RoleService, IRoleService };
