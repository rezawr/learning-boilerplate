import { RolePrincipal } from './models/role.model';
import { PermissionRecord } from './models/permission.model';

interface IThirdPartyRoleRepository {
  // getGotradeUsers(): Promise<UserRecord[]>;

  getRole(roleId: string): Promise<RolePrincipal>;

  getRoles(): Promise<RolePrincipal[]>;

  getUserRoles(userId: string): Promise<RolePrincipal[]>;

  assignRole(userId: string, roleId: string): Promise<void>;

  getUserPermissions(userId: string): Promise<PermissionRecord[]>;

  getAllPermissions(): Promise<string[]>;
}

export type { IThirdPartyRoleRepository };
