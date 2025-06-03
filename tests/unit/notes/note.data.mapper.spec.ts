import { describe, should as s } from 'vitest';
import {
  NOTE_CATEGORIES,
  Note,
  NotePrincipal,
  NoteRecord,
} from '../../../src/notes/domain/models/note.model';
import { NoteDataMapper } from '../../../src/notes/adapters/database/note.mapper';
import { NoteEntity } from '../../../src/notes/adapters/database/entities/main/note.entity';
import { Temporal } from '@js-temporal/polyfill';
import { UserDataMapper } from 'src/users/adapters/database/user.mapper';
import {
  USER_STATUS,
  UserPrincipal,
  UserRecord,
} from 'src/users/domain/models/user.model';

s();

describe('NoteDataMapper', () => {
  const userDataMapper = new UserDataMapper();
  const noteDataMapper = new NoteDataMapper(userDataMapper);

  describe('toDomain', () => {
    it('should convert NoteEntity to Note', () => {
      // Arrange
      const userPrincipal: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };

      const subj = new NoteEntity();
      subj.topic =
        'Id eligendi quam harum dignissimos accusamus accusantium eligendi expected velit.';
      subj.content = 'Aliquam expedita recusandae.';
      subj.categories = [NOTE_CATEGORIES.FEATURE_SUGGESTION];
      subj.createdAt = new Date('2023-03-22T16:00:00Z');
      subj.createdBy = 'Quis esse optio accusamus quaerat inventore.';
      subj.updatedAt = new Date('2023-04-28T16:00:00Z');
      subj.updatedBy =
        'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.';
      subj.id = '5957f6a3-f88b-4061-adfd-044808a6b6c9';
      subj.user = userDataMapper.fromPrincipal(userPrincipal);

      // Act
      const actual = noteDataMapper.toDomain(subj);

      // Assert
      const expected: Note = {
        principal: {
          id: '5957f6a3-f88b-4061-adfd-044808a6b6c9',
          record: {
            topic:
              'Id eligendi quam harum dignissimos accusamus accusantium eligendi expected velit.',
            content: 'Aliquam expedita recusandae.',
            categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
            createdAt: Temporal.Instant.from('2023-03-23T00:00:00+08:00'),
            createdBy: 'Quis esse optio accusamus quaerat inventore.',
            updatedAt: Temporal.Instant.from('2023-04-29T00:00:00+08:00'),
            updatedBy:
              'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.',
            customerId: undefined,
            customerName: undefined,
            deletedAt: undefined,
            comments: [],
          },
        },
        user: userPrincipal,
      };

      actual.should.deep.equal(expected);
    });
  });
  describe('toPrincipal', () => {
    it('should convert NoteEntity to NotePrincipal', () => {
      // Arrange
      const userPrincipal: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };

      const subj = new NoteEntity();
      subj.topic = 'Laborum quas pariatur natus quasi.';
      subj.content = 'Saepe impedit atque rerum est eum ducimus ipsum quae.';
      subj.categories = [NOTE_CATEGORIES.FEATURE_SUGGESTION];
      subj.createdAt = new Date('2024-01-20T16:00:00Z');
      subj.createdBy = 'Quis esse optio accusamus quaerat inventore.';
      subj.updatedAt = new Date('2024-01-05T16:00:00Z');
      subj.updatedBy =
        'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.';
      subj.id = 'a2ab81f8-7f9a-4da2-9f2c-e01e267b91d8';
      subj.user = userDataMapper.fromPrincipal(userPrincipal);

      const expected: NotePrincipal = {
        id: 'a2ab81f8-7f9a-4da2-9f2c-e01e267b91d8',
        record: {
          topic: 'Laborum quas pariatur natus quasi.',
          content: 'Saepe impedit atque rerum est eum ducimus ipsum quae.',
          categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
          createdAt: Temporal.Instant.from('2024-01-21T00:00:00+08:00'),
          createdBy: 'Quis esse optio accusamus quaerat inventore.',
          updatedAt: Temporal.Instant.from('2024-01-06T00:00:00+08:00'),
          updatedBy:
            'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.',
          customerId: undefined,
          customerName: undefined,
          deletedAt: undefined,
          comments: [],
        },
      };

      // Act
      const actual = noteDataMapper.toPrincipal(subj);

      // Assert
      actual.should.deep.equal(expected);
    });
  });
  describe('toRecord', () => {
    it('should convert NoteEntity to NoteRecord', () => {
      // Arrange
      const userPrincipal: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };

      const subj = new NoteEntity();
      subj.topic = 'Laborum quas pariatur natus quasi.';
      subj.content = 'Saepe impedit atque rerum est eum ducimus ipsum quae.';
      subj.categories = [NOTE_CATEGORIES.FEATURE_SUGGESTION];
      subj.createdAt = new Date('2023-12-09T16:00:00Z');
      subj.createdBy = 'Quis esse optio accusamus quaerat inventore.';
      subj.updatedAt = new Date('2023-11-10T16:00:00Z');
      subj.updatedBy =
        'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.';
      subj.id = 'a2ab81f8-7f9a-4da2-9f2c-e01e267b91d8';
      subj.user = userDataMapper.fromPrincipal(userPrincipal);

      // Act
      const actual = noteDataMapper.toRecord(subj);

      // Assert
      const expected: NoteRecord = {
        topic: 'Laborum quas pariatur natus quasi.',
        content: 'Saepe impedit atque rerum est eum ducimus ipsum quae.',
        categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
        createdAt: Temporal.Instant.from('2023-12-10T00:00:00+08:00'),
        createdBy: 'Quis esse optio accusamus quaerat inventore.',
        updatedAt: Temporal.Instant.from('2023-11-11T00:00:00+08:00'),
        updatedBy:
          'Soluta dolorum saepe sed dolorem voluptate aliquid voluptate doloribus non.',
        customerId: undefined,
        customerName: undefined,
        deletedAt: undefined,
        comments: [],
      };

      actual.should.deep.equal(expected);
    });
  });
  describe('fromRecord', () => {
    it('should convert NoteEntity from NoteRecord', () => {
      const subj: NoteRecord = {
        topic:
          'Consequuntur accusamus dolore vitae nulla corporis reprehenderit.',
        content:
          'Quisquam deserunt mollitia quisquam reprehenderit sapiente voluptates perferendis.',
        categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
        createdAt: Temporal.Instant.from('2024-08-21T00:00:00+08:00'),
        createdBy:
          'Maxime voluptas minus dolore nobis eius soluta voluptate quis.',
        updatedAt: Temporal.Instant.from('2024-01-23T00:00:00+08:00'),
        updatedBy: 'Quas ad fugit.',
      };

      const userPrincipal: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };
      const userReference = userDataMapper.fromPrincipal(userPrincipal);

      // Act
      const actual = noteDataMapper.fromRecord(userReference, subj);

      // Expected
      actual.should.be.instanceOf(NoteEntity);
      actual.user.should.deep.equal(userReference);
      actual.topic.should.equal(
        'Consequuntur accusamus dolore vitae nulla corporis reprehenderit.',
      );
      actual.content.should.equal(
        'Quisquam deserunt mollitia quisquam reprehenderit sapiente voluptates perferendis.',
      );
      actual.categories.should.deep.equal([NOTE_CATEGORIES.FEATURE_SUGGESTION]);
      actual.createdAt.should.deep.equal(new Date('2024-08-20T16:00:00Z'));
      actual.createdBy.should.equal(
        'Maxime voluptas minus dolore nobis eius soluta voluptate quis.',
      );
      actual.updatedAt.should.deep.equal(new Date('2024-01-22T16:00:00Z'));
      actual.updatedBy.should.equal('Quas ad fugit.');
      actual.customerId?.should.equal(undefined);
    });
  });
  describe('fromPrincipal', () => {
    it('should convert NoteEntity from NotePrincipal', () => {
      const subj: NotePrincipal = {
        record: {
          topic: 'Quis cum qui in alias.',
          content: 'Rem velit officia hic.',
          categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
          createdAt: Temporal.Instant.from('2023-08-23T00:00:00+08:00'),
          createdBy:
            'Facere fuga iure fugiat odit mollitia eius doloribus repellendus nulla.',
          updatedAt: Temporal.Instant.from('2023-05-08T00:00:00+08:00'),
          updatedBy:
            'Similique corrupti laborum rerum dignissimos esse nobis dolorum.',
          customerId: undefined,
          customerName: undefined,
          deletedAt: undefined,
        },
        id: 'id123',
      };

      const userPrincipal: UserPrincipal = {
        record: new UserRecord(
          'username',
          'first',
          'last',
          'email',
          USER_STATUS.ACTIVE,
        ),
        id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
      };
      const userReference = userDataMapper.fromPrincipal(userPrincipal);

      // Act
      const actual = noteDataMapper.fromPrincipal(userReference, subj);

      // Assert
      const expected = new NoteEntity();
      (expected.id = 'id123'),
        (expected.user = userReference),
        (expected.topic = 'Quis cum qui in alias.'),
        (expected.content = 'Rem velit officia hic.'),
        (expected.categories = [NOTE_CATEGORIES.FEATURE_SUGGESTION]),
        (expected.createdAt = new Date('2023-08-22T16:00:00.000Z')),
        (expected.createdBy =
          'Facere fuga iure fugiat odit mollitia eius doloribus repellendus nulla.'),
        (expected.updatedAt = new Date('2023-05-07T16:00:00.000Z')),
        (expected.updatedBy =
          'Similique corrupti laborum rerum dignissimos esse nobis dolorum.'),
        (expected.customerId = undefined),
        actual.should.deep.equal(expected);
    });
  });
});
