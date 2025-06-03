import { PinoLogger } from 'nestjs-pino';
import { PermissionRecord } from 'src/roles/domain/models/permission.model';
import { RolePrincipal, RoleRecord } from 'src/roles/domain/models/role.model';
import { IRoleService } from 'src/roles/domain/role.service';
import {
  UserRecord,
  UserPrincipal,
  User,
  USER_STATUS,
} from 'src/users/domain/models/user.model';
import { IUserRepository } from 'src/users/domain/user.repository';
import { UserService } from 'src/users/domain/user.service';
import { mock, instance, when, verify, anything } from 'ts-mockito';
import { describe, expect, should as s } from 'vitest';

const should = s();
type LoggerMockParams = {
  trace?: void;
  debug?: void;
  info?: void;
  warn?: void;
  error?: void;
  fatal?: void;
};

type UserRepoMockParams = {
  list?: User[];
  get?: User | null;
  create?: UserPrincipal;
  firstOrCreate?: UserPrincipal;
};

type RoleServiceMockParams = {
  list?: RolePrincipal[];
  assignRole?: void;
  getUserRoles?: RolePrincipal[];
  getUserPermissions?: PermissionRecord[];
};

const buildLoggerMock = (params: LoggerMockParams): PinoLogger => {
  const loggerMock = mock<PinoLogger>();
  if (params.trace) when(loggerMock.trace(anything())).thenResolve();
  if (params.debug) when(loggerMock.debug(anything())).thenResolve();
  if (params.info) when(loggerMock.info(anything())).thenResolve();
  if (params.warn) when(loggerMock.warn(anything())).thenResolve();
  if (params.error) when(loggerMock.error(anything())).thenResolve();
  if (params.fatal) when(loggerMock.fatal(anything())).thenResolve();

  return instance(loggerMock);
};

const buildUserRepoMock = (params: UserRepoMockParams): IUserRepository => {
  const userRepoMock = mock<IUserRepository>();
  if (params.list) when(userRepoMock.list()).thenResolve(params.list);
  if (params.get) when(userRepoMock.get(anything())).thenResolve(params.get);
  if (params.create)
    when(userRepoMock.create(anything())).thenResolve(params.create);
  if (params.firstOrCreate)
    when(userRepoMock.firstOrCreate(anything(), anything())).thenResolve(
      params.firstOrCreate,
    );
  return instance(userRepoMock);
};

const buildRoleServiceMock = (params: RoleServiceMockParams): IRoleService => {
  const roleServiceMock = mock<IRoleService>();
  if (params.list) when(roleServiceMock.list()).thenResolve(params.list);
  if (params.assignRole)
    when(roleServiceMock.assignRole(anything(), anything())).thenResolve(
      params.assignRole,
    );
  if (params.getUserRoles)
    when(roleServiceMock.getUserRoles(anything())).thenResolve(
      params.getUserRoles,
    );
  if (params.getUserPermissions)
    when(roleServiceMock.getUserPermissions(anything())).thenResolve(
      params.getUserPermissions,
    );
  return instance(roleServiceMock);
};

describe('UserService', () => {
  describe('create', () => {
    it('should create a new user', async () => {
      // Arrange
      const logger = buildLoggerMock({});
      const userRepo = buildUserRepoMock({
        create: {
          record: new UserRecord(
            'username',
            'first',
            'last',
            'email',
            USER_STATUS.ACTIVE,
          ),
          id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
        },
      });
      const roleService = buildRoleServiceMock({});
      const service = new UserService(logger, userRepo, roleService);
      const principal = new UserPrincipal(
        '0a9b3e73-301a-499a-ad5c-160c7f974838',
        new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
      );

      // Act
      const actual = await service.create(principal);

      // Assert
      const expected: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };

      actual.should.deep.equal(expected);
    });
  });

  describe('get', () => {
    describe('exist', () => {
      it('should get an user', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({
          get: {
            principal: new UserPrincipal(
              '0a9b3e73-301a-499a-ad5c-160c7f974838',
              new UserRecord(
                'username',
                'first',
                'last',
                'email',
                USER_STATUS.ACTIVE,
              ),
            ),
          },
        });
        const roleService = buildRoleServiceMock({});
        const service = new UserService(logger, userRepo, roleService);

        // Act
        const actual = await service.get(
          '0a9b3e73-301a-499a-ad5c-160c7f974838',
        );

        // Assert
        const expected: User = new User(
          new UserPrincipal(
            '0a9b3e73-301a-499a-ad5c-160c7f974838',
            new UserRecord(
              'username',
              'first',
              'last',
              'email',
              USER_STATUS.ACTIVE,
            ),
          ),
        );

        actual!.principal.should.deep.equal(expected.principal);
        should.not.exist(actual!.customerIds);
        should.not.exist(actual!.permissions);
        should.not.exist(actual!.rmWeeklyOutputMetric);
        should.not.exist(actual!.roles);
      });
    });

    describe('not exist', () => {
      it('should return null', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({});
        const roleService = buildRoleServiceMock({});
        const service = new UserService(logger, userRepo, roleService);

        // Act
        const actual = await service.get(
          '0a9b3e73-301a-499a-ad5c-160c7f974838',
        );

        // Assert
        should.not.exist(actual);
      });
    });
  });

  describe('firstOrCreate', () => {
    it('should firstOrCreate an user', async () => {
      // Arrange
      const logger = buildLoggerMock({});
      const userRepo = buildUserRepoMock({
        firstOrCreate: {
          record: new UserRecord(
            'username',
            'first',
            'last',
            'email',
            USER_STATUS.ACTIVE,
          ),
          id: 'google-oauth2_1234567890',
        },
      });
      const roleService = buildRoleServiceMock({});
      const service = new UserService(logger, userRepo, roleService);

      const filters = {};
      const subj: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: 'google-oauth2_1234567890',
      };

      // Act
      const actual = await service.firstOrCreate(filters, subj);

      // Assert
      const expected: UserPrincipal = subj;

      actual.should.deep.equal(expected);
    });
  });

  describe('firstOrCreate', () => {
    it('should firstOrCreate an user', async () => {
      // Arrange
      const logger = buildLoggerMock({});
      const userRepo = buildUserRepoMock({
        firstOrCreate: {
          record: new UserRecord(
            'username',
            'first',
            'last',
            'email',
            USER_STATUS.ACTIVE,
          ),
          id: 'google-oauth2_1234567890',
        },
      });
      const roleService = buildRoleServiceMock({});
      const service = new UserService(logger, userRepo, roleService);

      const filters = {};
      const subj: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: 'google-oauth2_1234567890',
      };

      // Act
      const actual = await service.firstOrCreate(filters, subj);

      // Assert
      const expected: UserPrincipal = subj;

      actual.should.deep.equal(expected);
    });
  });

  describe('getRoles', () => {
    describe('user exist', () => {
      it('should return user rolePrincipal', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({
          get: new User(
            new UserPrincipal(
              'google-oauth2_1234567890',
              new UserRecord(
                'username',
                'first',
                'last',
                'email',
                USER_STATUS.ACTIVE,
              ),
            ),
          ),
        });
        const roleService = buildRoleServiceMock({
          getUserRoles: [
            new RolePrincipal('id123', new RoleRecord('name', 'description')),
          ],
        });
        const service = new UserService(logger, userRepo, roleService);

        // Act
        const actual = await service.getRoles('google-oauth2_1234567890');

        // Assert
        const expected: RolePrincipal[] = [
          new RolePrincipal('id123', new RoleRecord('name', 'description')),
        ];

        actual.should.deep.equal(expected);
      });
    });

    describe('does not exist', () => {
      it('should return error User not found', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({});
        const roleService = buildRoleServiceMock({});
        const service = new UserService(logger, userRepo, roleService);

        // Act and Assert
        await expect(service.getRoles('doesntExistUserId')).rejects.toThrow(
          'User not found',
        );

        try {
          // Act
          await service.getRoles('doesntExistUserId');

          // If the above line doesn't throw, this one will make the test fail
          expect(false).toBe(USER_STATUS.ACTIVE);
        } catch (err: any) {
          // Assert
          expect(err.message).toBe('User not found');
        }
      });
    });
  });

  describe('assignRole', () => {
    describe('user exist', () => {
      it('should return user rolePrincipal', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({
          get: new User(
            new UserPrincipal(
              'google-oauth2_1234567890',
              new UserRecord(
                'username',
                'first',
                'last',
                'email',
                USER_STATUS.ACTIVE,
              ),
            ),
          ),
        });

        const roleServiceMock = mock<IRoleService>();
        when(roleServiceMock.assignRole(anything(), anything())).thenResolve();
        const roleService = instance(roleServiceMock);
        const service = new UserService(logger, userRepo, roleService);

        // Act
        await service.assignRole('google-oauth2_1234567890', 'roleId123');

        // Assert
        verify(roleServiceMock.assignRole(anything(), anything())).once();
      });
    });

    describe('does not exist', () => {
      it('should return error User not found', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({});

        const roleServiceMock = mock<IRoleService>();
        const roleService = instance(roleServiceMock);
        const service = new UserService(logger, userRepo, roleService);

        // Act and Assert
        await expect(
          service.assignRole('doesntExistUserId', 'roleId123'),
        ).rejects.toThrow('User not found');

        try {
          // Act
          await service.assignRole('doesntExistUserId', 'roleId123');

          // If the above line doesn't throw, this one will make the test fail
          expect(false).toBe(USER_STATUS.ACTIVE);
        } catch (err: any) {
          // Assert
          expect(err.message).toBe('User not found');
        }

        verify(roleServiceMock.assignRole(anything(), anything())).never();
      });
    });
  });

  describe('getPermissions', () => {
    describe('user exist', () => {
      it('should return user rolePrincipal', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({
          get: new User(
            new UserPrincipal(
              'google-oauth2_1234567890',
              new UserRecord(
                'username',
                'first',
                'last',
                'email',
                USER_STATUS.ACTIVE,
              ),
            ),
          ),
        });
        const permissionRecord = new PermissionRecord(
          'permissionName',
          'resource',
          'resourceServerName',
          'resourceServerIdentifier',
          [
            {
              sourceId: 'sourceId1',
              sourceName: 'sourceName',
              sourceType: 'sourceType',
            },
          ],
        );
        const roleService = buildRoleServiceMock({
          getUserPermissions: [permissionRecord],
        });
        const service = new UserService(logger, userRepo, roleService);

        // Act
        const actual = await service.getPermissions('google-oauth2_1234567890');

        // Assert
        const expected: PermissionRecord[] = [permissionRecord];

        actual.should.deep.equal(expected);
      });
    });

    describe('does not exist', () => {
      it('should return error User not found', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({});

        const roleServiceMock = mock<IRoleService>();
        const roleService = instance(roleServiceMock);
        const service = new UserService(logger, userRepo, roleService);

        // Act and Assert
        await expect(
          service.getPermissions('doesntExistUserId'),
        ).rejects.toThrow('User not found');

        try {
          // Act
          await service.getPermissions('doesntExistUserId');

          // If the above line doesn't throw, this one will make the test fail
          expect(false).toBe(USER_STATUS.ACTIVE);
        } catch (err: any) {
          // Assert
          expect(err.message).toBe('User not found');
        }

        verify(roleServiceMock.getUserPermissions(anything())).never();
      });
    });
  });
  describe('profile', () => {
    describe('user exist', () => {
      it('should return user rolePrincipal', async () => {
        // Arrange
        const user = new User(
          new UserPrincipal(
            'google-oauth2_1234567890',
            new UserRecord(
              'username',
              'first',
              'last',
              'email',
              USER_STATUS.ACTIVE,
            ),
          ),
        );
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({
          get: user,
        });
        const permissionRecord = new PermissionRecord(
          'permissionName',
          'resource',
          'resourceServerName',
          'resourceServerIdentifier',
          [
            {
              sourceId: 'sourceId1',
              sourceName: 'sourceName',
              sourceType: 'sourceType',
            },
          ],
        );
        const rolePrincipals = [
          new RolePrincipal('id123', new RoleRecord('name', 'description')),
        ];
        const roleService = buildRoleServiceMock({
          getUserPermissions: [permissionRecord],
          getUserRoles: rolePrincipals,
        });
        const service = new UserService(logger, userRepo, roleService);

        // Act
        const actual = await service.profile('google-oauth2_1234567890');

        // Assert
        const expected: User = user;
        expected.roles = rolePrincipals;
        expected.permissions = [permissionRecord];

        actual.should.deep.equal(expected);
      });
    });

    describe('does not exist', () => {
      it('should return error User not found', async () => {
        // Arrange
        const logger = buildLoggerMock({});
        const userRepo = buildUserRepoMock({});

        const roleServiceMock = mock<IRoleService>();
        const roleService = instance(roleServiceMock);
        const service = new UserService(logger, userRepo, roleService);

        // Act and Assert
        await expect(service.profile('doesntExistUserId')).rejects.toThrow(
          'User not found',
        );

        try {
          // Act
          await service.profile('doesntExistUserId');

          // If the above line doesn't throw, this one will make the test fail
          expect(false).toBe(USER_STATUS.ACTIVE);
        } catch (err: any) {
          // Assert
          expect(err.message).toBe('User not found');
        }

        verify(roleServiceMock.getUserPermissions(anything())).never();
        verify(roleServiceMock.getUserRoles(anything())).never();
      });
    });
  });
});
