import { describe, should as s } from 'vitest';
import {
  NOTE_CATEGORIES,
  Note,
  NoteRecord,
} from '../../../src/notes/domain/models/note.model';
import { NoteApiV1Mapper } from '../../../src/notes/adapters/api/v1/note.mapper';
import { CreateNoteReq } from '../../../src/notes/adapters/api/v1/dto/note.req';
import { NoteRes } from '../../../src/notes/adapters/api/v1/dto/note.res';
import { Temporal } from '@js-temporal/polyfill';
import { USER_STATUS } from 'src/users/domain/models/user.model';

s();

describe('NoteApiV1Mapper', () => {
  const service = new NoteApiV1Mapper();
  describe('fromCreateReq', () => {
    it('should convert CreateReq to domain', () => {
      const subj: CreateNoteReq = {
        topic: 'Ipsum explicabo temporibus.',
        content: 'Explicabo ullam eius.',
        categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
        created_at: '2023-06-30T00:00:00+08:00',
        created_by:
          'Ullam pariatur corrupti laboriosam vitae fuga totam quibusdam.',
        updated_at: '2024-02-08T00:00:00+08:00',
        updated_by:
          'Culpa modi corporis voluptatem et mollitia porro laboriosam porro.',
      };
      const ex: NoteRecord = {
        topic: 'Ipsum explicabo temporibus.',
        content: 'Explicabo ullam eius.',
        categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
        createdAt: Temporal.Instant.from('2023-06-30T00:00:00+08:00'),
        createdBy:
          'Ullam pariatur corrupti laboriosam vitae fuga totam quibusdam.',
        updatedAt: Temporal.Instant.from('2024-02-08T00:00:00+08:00'),
        updatedBy:
          'Culpa modi corporis voluptatem et mollitia porro laboriosam porro.',
        customerId: undefined,
      };
      const act = service.fromCreateReq(subj);
      act.should.deep.equal(ex);
    });
  });
  describe('toRes', () => {
    it('should convert domain to PrincipalRes', () => {
      const subj: Note = {
        user: {
          id: '1bb1a114-413d-4ce0-9329-d238295c87b8',
          record: {
            email: 'test@test.com',
            firstName: 'test',
            lastName: 'test',
            name: 'test test',
            status: USER_STATUS.ACTIVE,
            fullName: 'test test',
          },
        },
        principal: {
          id: '0bb1a114-413d-4ce0-9329-d238295c87b7',
          record: {
            topic:
              'Cum quidem necessitatibus harum distinctio necessitatibus iure deleniti et exercitationem.',
            content: 'Quas suscipit rerum sint nesciunt sint.',
            categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
            createdAt: Temporal.Instant.from('2023-07-19T00:00:00+08:00'),
            createdBy:
              'Porro earum laudantium consequatur recusandae dolor odio sit.',
            updatedAt: Temporal.Instant.from('2023-08-18T00:00:00+08:00'),
            updatedBy: 'Laborum praesentium tempora in.',
          },
        },
      };
      const ex: NoteRes = {
        id: '0bb1a114-413d-4ce0-9329-d238295c87b7',
        topic:
          'Cum quidem necessitatibus harum distinctio necessitatibus iure deleniti et exercitationem.',
        content: 'Quas suscipit rerum sint nesciunt sint.',
        categories: [NOTE_CATEGORIES.FEATURE_SUGGESTION],
        created_at: '2023-07-18T16:00:00Z',
        created_by:
          'Porro earum laudantium consequatur recusandae dolor odio sit.',
        updated_at: '2023-08-17T16:00:00Z',
        updated_by: 'Laborum praesentium tempora in.',
        customer_id: undefined,
        customer_name: undefined,
      };
      const act = service.toRes(subj);
      act.should.deep.equal(ex);
    });
  });
});
