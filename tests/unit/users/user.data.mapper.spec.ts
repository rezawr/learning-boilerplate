import { describe, it, should } from 'vitest';
import { NoteEntity } from 'src/notes/adapters/database/entities/main/note.entity';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { UserDataMapper } from 'src/users/adapters/database/user.mapper';
import {
  UserRecord,
  UserPrincipal,
  USER_STATUS,
} from 'src/users/domain/models/user.model';

should(); // activate should assertions

describe('UserDataMapper', () => {
  const mapper = new UserDataMapper();

  describe('fromRecord', () => {
    it('should convert UserRecord to UserEntity', () => {
      const record = new UserRecord(
        'username',
        'first',
        'last',
        'user@test.com',
        USER_STATUS.ACTIVE,
      );
      const entity = mapper.fromRecord(record);

      entity.name.should.equal('username');
      entity.firstName.should.equal('first');
      entity.lastName.should.equal('last');
      entity.email.should.equal('user@test.com');
      entity.status.should.equal(USER_STATUS.ACTIVE);
    });
  });

  describe('fromPrincipal', () => {
    it('should convert UserPrincipal to UserEntity', () => {
      const record = new UserRecord(
        'username',
        'first',
        'last',
        'user@test.com',
        USER_STATUS.ACTIVE,
      );
      const principal = new UserPrincipal('uuid-string', record);
      const entity = mapper.fromPrincipal(principal);

      entity.id.should.equal('uuid-string');
      entity.name.should.equal('username');
      entity.firstName.should.equal('first');
      entity.lastName.should.equal('last');
      entity.email.should.equal('user@test.com');
      entity.status.should.equal(USER_STATUS.ACTIVE);
    });
  });

  describe('toRecord', () => {
    it('should convert UserEntity to UserRecord', () => {
      const entity = new UserEntity();
      entity.name = 'username';
      entity.firstName = 'first';
      entity.lastName = 'last';
      entity.email = 'user@test.com';

      const record = mapper.toRecord(entity);

      record.name.should.equal('username');
      record.firstName.should.equal('first');
      record.lastName.should.equal('last');
      record.email.should.equal('user@test.com');
    });
  });

  describe('toPrincipal', () => {
    it('should convert UserEntity to UserPrincipal', () => {
      const entity = new UserEntity();
      entity.id = 'uuid-string';
      entity.name = 'username';
      entity.firstName = 'first';
      entity.lastName = 'last';
      entity.email = 'user@test.com';

      const principal = mapper.toPrincipal(entity);

      principal.id.should.equal('uuid-string');
      principal.record.name.should.equal('username');
      principal.record.firstName.should.equal('first');
      principal.record.lastName.should.equal('last');
      principal.record.email.should.equal('user@test.com');
    });
  });

  describe('toDomain', () => {
    it('should convert UserEntity to domain user', () => {
      const entity = new UserEntity();
      entity.id = 'uuid-string';
      entity.name = 'username';
      entity.firstName = 'first';
      entity.lastName = 'last';
      entity.email = 'user@test.com';

      const note = new NoteEntity();
      note.user = entity;

      const domainUser = mapper.toDomain(entity, [1, 2, 3]);

      domainUser.principal.id.should.equal('uuid-string');
      domainUser.principal.record.name.should.equal('username');
      domainUser.principal.record.firstName.should.equal('first');
      domainUser.principal.record.lastName.should.equal('last');
      domainUser.principal.record.email.should.equal('user@test.com');

      domainUser.customerIds?.length.should.equal(3);
      domainUser.customerIds?.[0].should.equal(1);
      domainUser.customerIds?.[1].should.equal(2);
      domainUser.customerIds?.[2].should.equal(3);
    });
  });
});
