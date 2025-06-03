import { describe, expect, should as s } from 'vitest';
import { anything, instance, mock, when } from 'ts-mockito';
import {
  Note,
  PaginatedNote,
} from '../../../src/notes/domain/models/note.model';
import { INoteRepository } from '../../../src/notes/domain/note.repository';
import { NoteService } from '../../../src/notes/domain/note.service';
import { Temporal } from '@js-temporal/polyfill';
import {
  USER_STATUS,
  UserPrincipal,
  UserRecord,
} from 'src/users/domain/models/user.model';

const should = s();
type NoteMockParams = {
  search?: PaginatedNote;
  get?: Note | null;
  create?: Note;
  update?: Note;
  delete?: void;
};

const buildMock = (params: NoteMockParams): INoteRepository => {
  const noteRepoMock = mock<INoteRepository>();
  if (params.search)
    when(
      noteRepoMock.search(anything(), anything(), anything(), anything()),
    ).thenResolve(params.search);
  if (params.get) when(noteRepoMock.get(anything())).thenResolve(params.get);
  if (params.create)
    when(noteRepoMock.create(anything(), anything())).thenResolve(
      params.create,
    );
  if (params.update)
    when(noteRepoMock.update(anything(), anything())).thenResolve(
      params.update,
    );
  return instance(noteRepoMock);
};

describe('INoteService', () => {
  describe('search', () => {
    it('should return a paginated note', async () => {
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
      const note = new Note(
        {
          id: 'acd2a804-87bd-485f-9015-b8d30851ef9f',
          record: {
            topic:
              'Expedita possimus repellendus officia voluptas quo expedita.',
            content:
              'Delectus non qui iure quis vero nihil officia explicabo magni.',
            tag: 'Cumque cum at.',
            createdAt: Temporal.Instant.from('2023-06-25T00:00:00+08:00'),
            createdBy:
              'Fugit ducimus aut adipisci asperiores ratione cum quae.',
            updatedAt: Temporal.Instant.from('2024-07-11T00:00:00+08:00'),
            updatedBy: 'Incidunt impedit perferendis.',
          },
        },
        userPrincipal,
      );

      const paginatedNote: PaginatedNote = {
        pageNumber: 1,
        pageSize: 1,
        totalPages: 1,
        totalRecords: 1,
        data: [note],
      };
      const repo = buildMock({
        search: {
          pageNumber: 1,
          pageSize: 1,
          totalPages: 1,
          totalRecords: 1,
          data: [
            {
              principal: note.principal,
              user: note.user,
            },
          ],
        },
      });

      const service = new NoteService(repo);

      // Act
      const actual = await service.search();

      // Assert
      actual.should.deep.equal(paginatedNote);
    });
  });

  describe('get', () => {
    describe('exist', () => {
      it('should return the noteRepo with the id', async () => {
        // Arrange
        const userPrincipal: UserPrincipal = {
          record: new UserRecord('username', 'first', 'last', 'email', true),
          id: '0a9b3e73-301a-499a-ad5c-160c7f974838',
        };
        const note = new Note(
          {
            id: 'acd2a804-87bd-485f-9015-b8d30851ef9f',
            record: {
              topic:
                'Expedita possimus repellendus officia voluptas quo expedita.',
              content:
                'Delectus non qui iure quis vero nihil officia explicabo magni.',
              tag: 'Cumque cum at.',
              createdAt: Temporal.Instant.from('2023-06-25T00:00:00+08:00'),
              createdBy:
                'Fugit ducimus aut adipisci asperiores ratione cum quae.',
              updatedAt: Temporal.Instant.from('2024-07-11T00:00:00+08:00'),
              updatedBy: 'Incidunt impedit perferendis.',
            },
          },
          userPrincipal,
        );
        const repo = buildMock({
          get: {
            principal: note.principal,
            user: note.user,
          },
        });

        const service = new NoteService(repo);

        // Act
        const actual = await service.get(
          'ef4ab2f6-ea16-4761-b7ba-43add02acd48',
        );

        // Assert
        should.exist(actual);
        actual!.should.deep.equal(note);
      });
    });

    describe('not exist', () => {
      it('should return null', async () => {
        // Arrange
        const repo = buildMock({});
        const service = new NoteService(repo);

        // Act
        const actual = await service.get(
          'a3109bb9-947e-46ff-be6a-7b8fd1ae0dde',
        );

        // Assert
        should.not.exist(actual);
      });
    });
  });

  describe('create', () => {
    it('should create a new note', async () => {
      // Assert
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
      const note = new Note(
        {
          id: 'acd2a804-87bd-485f-9015-b8d30851ef9f',
          record: {
            topic:
              'Expedita possimus repellendus officia voluptas quo expedita.',
            content:
              'Delectus non qui iure quis vero nihil officia explicabo magni.',
            tag: 'Cumque cum at.',
            createdAt: Temporal.Instant.from('2023-06-25T00:00:00+08:00'),
            createdBy:
              'Fugit ducimus aut adipisci asperiores ratione cum quae.',
            updatedAt: Temporal.Instant.from('2024-07-11T00:00:00+08:00'),
            updatedBy: 'Incidunt impedit perferendis.',
          },
        },
        userPrincipal,
      );
      const repo = buildMock({
        create: {
          principal: note.principal,
          user: note.user,
        },
      });

      const service = new NoteService(repo);

      // Act
      const actual = await service.create(userPrincipal, note.principal.record);

      // Assert
      should.exist(actual);
      actual!.should.deep.equal(note);
    });
  });

  describe('update', () => {
    it('should create an existing note', async () => {
      // Assert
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
      const note = new Note(
        {
          id: 'acd2a804-87bd-485f-9015-b8d30851ef9f',
          record: {
            topic:
              'Expedita possimus repellendus officia voluptas quo expedita.',
            content:
              'Delectus non qui iure quis vero nihil officia explicabo magni.',
            tag: 'Cumque cum at.',
            createdAt: Temporal.Instant.from('2023-06-25T00:00:00+08:00'),
            createdBy:
              'Fugit ducimus aut adipisci asperiores ratione cum quae.',
            updatedAt: Temporal.Instant.from('2024-07-11T00:00:00+08:00'),
            updatedBy: 'Incidunt impedit perferendis.',
          },
        },
        userPrincipal,
      );
      const repo = buildMock({
        update: {
          principal: note.principal,
          user: note.user,
        },
      });

      const service = new NoteService(repo);

      // Act
      const actual = await service.update(
        'acd2a804-87bd-485f-9015-b8d30851ef9f',
        note.principal.record,
      );

      // Assert
      should.exist(actual);
      actual!.should.deep.equal(note);
    });
  });

  describe('delete', () => {
    it('should delete an existing note', async () => {
      const repo = buildMock({});
      const service = new NoteService(repo);

      const actual = async () =>
        await service.delete('1f1cd019-9f14-4038-8ccd-7088c12279b2');

      expect(actual).to.not.throw('Does not exist');
    });
  });
});
