import { Inject, Injectable } from '@nestjs/common';
import { User, UserPrincipal, UserRecord } from './models/user.model';
import { IUserRepository } from './user.repository';
import { UserRepository } from '../adapters/database/user.repository';
import { RolePrincipal } from 'src/roles/domain/models/role.model';
import { RoleService, IRoleService } from 'src/roles/domain/role.service';
import { replace } from 'lodash';
import { PermissionRecord } from 'src/roles/domain/models/permission.model';
import { PinoLogger } from 'nestjs-pino';
import { GtiRmRepository } from '../adapters/external/thirdparty/gti-rm.repository';
import { File } from '@nest-lab/fastify-multer';
import { validate } from 'class-validator';

interface IUserService {
  list(): Promise<User[]>;

  get(id: string): Promise<User | null>;

  create(props: UserPrincipal): Promise<UserPrincipal>;

  firstOrCreate(filters: any, props: UserPrincipal): Promise<UserPrincipal>;

  search(limit?: number, skip?: number, filters?: any): Promise<User[]>;

  update(id: string, props: UserRecord): Promise<UserPrincipal>;

  validateUserIds(userIds: string[]): Promise<void>;

  getRoles(id: string): Promise<RolePrincipal[]>;

  assignRole(id: string, roleId: string): Promise<void>;

  getPermissions(id: string): Promise<PermissionRecord[]>;

  profile(id: string): Promise<User>;

  uploadImage(
    id: string,
    filename: string,
    image: File,
  ): Promise<UserPrincipal>;
}

@Injectable()
class UserService implements IUserService {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(UserRepository) private readonly repo: IUserRepository,
    @Inject(RoleService) private readonly roleService: IRoleService,
    @Inject(GtiRmRepository) private readonly gtiRmRepo: GtiRmRepository,
  ) {}

  async create(principal: UserPrincipal): Promise<UserPrincipal> {
    this.logger.info('Creating user' + JSON.stringify(principal));
    return this.repo.create(principal);
  }

  async get(id: string): Promise<User | null> {
    this.logger.info('Getting user ' + id);
    const user = await this.repo.get(id);
    if (user == null) return null;
    return user;
  }

  async firstOrCreate(
    filters: any,
    principal: UserPrincipal,
  ): Promise<UserPrincipal> {
    this.logger.setContext(`${UserService.name} - ${this.firstOrCreate.name}`);
    this.logger.info('First or create user');

    return this.repo.firstOrCreate(filters, principal);
  }

  async list(): Promise<User[]> {
    return this.repo.list();
  }

  async search(limit?: number, skip?: number, filters?: any): Promise<User[]> {
    return this.repo.search(limit, skip, filters);
  }

  async update(id: string, props: UserRecord): Promise<UserPrincipal> {
    return this.repo.update(id, props);
  }

  async validateUserIds(userIds: string[]): Promise<void> {
    this.logger.setContext(
      `${UserService.name} - ${this.validateUserIds.name}`,
    );

    this.logger.info('Validating user ids');
    const users = await Promise.all(
      userIds.map(async userId => {
        const user = await this.get(userId);
        if (user == null) throw new Error(`User id ${userId} is not found`);
        return user;
      }),
    );

    const errors = await Promise.all(
      users.map(async user => {
        const errors = await validate(user);
        return errors;
      }),
    );

    const hasErrors = errors.some(x => x.length > 0);
    if (hasErrors) {
      throw new Error('Validation errors');
    }
  }

  async getRoles(userId: string): Promise<RolePrincipal[]> {
    const user = await this.get(userId);
    if (user == null) throw new Error('User not found');

    const authProviderId = replace(user.principal.id, '_', '|');

    return await this.roleService.getUserRoles(authProviderId);
  }

  async assignRole(userId: string, roleId: string): Promise<void> {
    const user = await this.get(userId);
    if (user == null) throw new Error('User not found');

    const authProviderId = replace(user.principal.id, '_', '|');
    await this.roleService.assignRole(authProviderId, roleId);
  }

  async getPermissions(userId: string): Promise<PermissionRecord[]> {
    const user = await this.get(userId);
    if (user == null) throw new Error('User not found');

    const authProviderId = replace(user.principal.id, '_', '|');

    return await this.roleService.getUserPermissions(authProviderId);
  }

  async profile(id: string): Promise<User> {
    const user = await this.get(id);

    if (user == null) throw new Error('User not found');

    const permissions = await this.getPermissions(id);
    const roles = await this.getRoles(id);

    user.roles = roles;
    user.permissions = permissions;

    return user;
  }

  async uploadImage(
    id: string,
    filename: string,
    image: File,
  ): Promise<UserPrincipal> {
    this.logger.info(`Uploading image ${filename} for user ${id}`);
    const user = await this.get(id);
    if (user == null) throw new Error('User not found');

    const rmImageRecord = await this.gtiRmRepo.uploadImage(id, filename, image);

    user.principal.record.backgroundImageS3Path =
      rmImageRecord.backgroundImageS3Path;
    user.principal.record.homecardImageS3Path =
      rmImageRecord.homecardImageS3Path;

    return this.update(id, user.principal.record);
  }
}

export { UserService, IUserService };
