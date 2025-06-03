import { advanceQueryReqSchema } from 'src/common/common.zod';
import { NOTE_FILTERED_COLUMN } from 'src/notes/domain/models/note.model';
import { USER_STATUS } from 'src/users/domain/models/user.model';
import { string, z } from 'zod';

// Users
const createUserReqSchema = z.object({
  auth0_id: string().min(1).max(256),
  name: string().min(1).max(256),
  first_name: string().max(256),
  last_name: string().max(256),
  email: string().email(),
  status: string().min(1).max(256),
  whatsapp_number: string().min(1).max(256).optional(),
  whatsapp_url_link: string().min(1).max(256).optional(),
});

const patchUserReqSchema = z.object({
  name: string().min(1).max(256).optional(),
  first_name: string().min(1).max(256).optional(),
  last_name: string().min(1).max(256).optional(),
  email: string().email().optional(),
  status: z.nativeEnum(USER_STATUS).optional(),
  invited_at: string().datetime({ offset: false }).optional(),
  joined_at: string().datetime({ offset: false }).optional(),
  whatsapp_number: string().min(1).max(256).optional(),
  whatsapp_url_link: string().min(1).max(256).optional(),
});

const userFilterRequest = z
  .object({
    auth0_id: string().min(1).max(256).optional(),
    email: string().email().optional(),
  })
  .refine(data => data.auth0_id || data.email, {
    message: 'At least one field is required',
    path: [], // This indicates the error is for the root object
  });

const updateUserReqSchema = z.object({});

// Role
const assignRoleReqSchema = z.object({
  role_id: string().min(1).max(256),
});

// Notes
const noteReqSchema = z.union([
  z.literal('customer_id'),
  z.literal('-customer_id'),
  z.literal('categories'),
  z.literal('-categories'),
  z.literal('created_at'),
  z.literal('-created_at'),
  z.literal('created_by'),
  z.literal('-created_by'),
  z.literal('updated_at'),
  z.literal('-updated_at'),
  z.literal('updated_by'),
  z.literal('-updated_by'),
]);

const noteAdvanceQueryReqSchema = advanceQueryReqSchema(
  noteReqSchema,
  z.nativeEnum(NOTE_FILTERED_COLUMN),
);

// Deprecate this
const searchNoteReqSchema = z.object({
  customerId: z.number().int().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  skip: z.number().int().min(0).optional(),
});

export {
  // User
  createUserReqSchema,
  patchUserReqSchema,
  userFilterRequest,
  updateUserReqSchema,

  // Role
  assignRoleReqSchema,

  // Note
  noteAdvanceQueryReqSchema,
  searchNoteReqSchema,
};
