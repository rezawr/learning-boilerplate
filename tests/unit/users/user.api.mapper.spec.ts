import { describe, it, should } from 'vitest';
import { UserApiV1Mapper } from 'src/users/adapters/api/v1/user.mapper';
import {
  USER_STATUS,
  User,
  UserPrincipal,
  UserRecord,
} from 'src/users/domain/models/user.model';
import { RolePrincipal } from 'src/roles/domain/models/role.model';
import { PermissionRecord } from 'src/roles/domain/models/permission.model';

should(); // activate should assertions
describe('UserApiV1Mapper', () => {
  const mapper = new UserApiV1Mapper();

  describe('fromCreateReq', () => {
    it('should convert CreateUserReq to UserPrincipal', () => {
      // Arrange
      const createUserReq = {
        auth0_id: 'auth0|id',
        name: 'username',
        first_name: 'first',
        last_name: 'last',
        email: 'email@email.com',
        status: 'ACTIVE',
        whatsapp_number: '1234567890',
      };

      // Act
      const principal = mapper.fromCreateReq(createUserReq);

      // Assert
      const expected = new UserPrincipal(
        'auth0|id',
        new UserRecord(
          'username',
          'first',
          'last',
          'email@email.com',
          USER_STATUS.ACTIVE,
        ),
      );

      principal.id.should.equal(expected.id);
      principal.record.name.should.equal(expected.record.name);
      principal.record.firstName.should.equal(expected.record.firstName);
      principal.record.lastName.should.equal(expected.record.lastName);
      principal.record.email.should.equal(expected.record.email);
    });
  });
  describe('principalToRes', () => {
    it('should convert UserPrincipal to UserRes', () => {
      // Arrange
      const principal = new UserPrincipal(
        'auth0|id',
        new UserRecord(
          'username',
          'first',
          'last',
          'email@email.com',
          USER_STATUS.ACTIVE,
        ),
      );

      // Act
      const response = mapper.principalToRes(principal);

      // Assert
      response.id.should.equal(principal.id);
      response.name.should.equal(principal.record.name);
      response.firstName.should.equal(principal.record.firstName);
      response.lastName.should.equal(principal.record.lastName);
      response.email.should.equal(principal.record.email);
    });
  });
  describe('toRes', () => {
    it('should convert User to UserRes including roles and permissions', () => {
      // Arrange
      const roleRecord = {
        name: 'admin',
        description: 'Administrator',
      };
      const role = new RolePrincipal('role_id', roleRecord);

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

      const principal = new UserPrincipal(
        'auth0|id3',
        new UserRecord(
          'username3',
          'first3',
          'last3',
          'email3@email.com',
          USER_STATUS.ACTIVE,
        ),
      );
      const user = new User(principal, [role], [permissionRecord]);

      // Act
      const response = mapper.toRes(user);

      // Assert
      response.id.should.equal(user.principal.id);
      response.name.should.equal(user.principal.record.name);
      response.firstName.should.equal(user.principal.record.firstName);
      response.lastName.should.equal(user.principal.record.lastName);
      response.email.should.equal(user.principal.record.email);

      // Assert roles
      response.roles?.[0].id.should.equal(role.id);
      response.roles?.[0].name.should.equal(roleRecord.name);
      response.roles?.[0].description.should.equal(roleRecord.description);

      // Assert permissions
      response.permissions?.[0].permission.should.equal(
        permissionRecord.permissionName,
      );
      response.permissions?.[0].description.should.equal(
        permissionRecord.description,
      );
    });
  });

  describe('toRoleRes', () => {
    it('should convert RolePrincipal to UserRoleRes', () => {
      // Arrange
      const roleRecord = {
        name: 'admin',
        description: 'Administrator',
      };
      const role = new RolePrincipal('role_id', roleRecord);

      // Act
      const response = mapper.toRoleRes(role);

      // Assert
      response.id.should.equal(role.id);
      response.name.should.equal(roleRecord.name);
      response.description.should.equal(roleRecord.description);
    });
  });
});
