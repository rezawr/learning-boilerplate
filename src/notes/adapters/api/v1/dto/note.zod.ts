import { NOTE_CATEGORIES } from 'src/notes/domain/models/note.model';
import { z } from 'zod';

const createNoteReqSchema = z.object({
  topic: z.string(),
  content: z.string(),
  categories: z
    .nativeEnum(NOTE_CATEGORIES)
    .or(z.array(z.nativeEnum(NOTE_CATEGORIES)))
    .optional(),
  created_at: z.string().datetime({ offset: false }).optional(),
  created_by: z.string().optional(),
  updated_at: z.string().datetime({ offset: false }).optional(),
  updated_by: z.string().optional(),
  customer_id: z.number().int().optional(),
});

const updateNoteReqSchema = z.object({
  topic: z.string(),
  content: z.string(),
  categories: z
    .nativeEnum(NOTE_CATEGORIES)
    .or(z.array(z.nativeEnum(NOTE_CATEGORIES)))
    .optional(),
  created_at: z.string().datetime({ offset: false }).optional(),
  created_by: z.string(),
  updated_at: z.string().datetime({ offset: false }).optional(),
  updated_by: z.string(),
  customer_id: z.number().int().optional(),
});

const searchNoteQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  skip: z.number().int().min(0).optional(),
});

const createNoteCommentReqSchema = z.object({
  comment_identifier: z.string(),
  start_position: z.number().int(),
  end_position: z.number().int(),
  content: z.string(),
});

const updateNoteCommentReqSchema = z
  .object({
    content: z.string().optional(),
    is_resolved: z.boolean().optional(),
  })
  .refine(
    data => {
      if (!data.content && data.is_resolved == undefined) {
        return false;
      }
      return true;
    },
    {
      message: 'At least content or resolved must be filled',
      path: ['content', 'isResolved'],
    },
  );

const createCommentReactionReqSchema = z.object({
  emoji: z.string(),
});

export {
  createNoteReqSchema,
  updateNoteReqSchema,
  searchNoteQuerySchema,
  createNoteCommentReqSchema,
  updateNoteCommentReqSchema,
  createCommentReactionReqSchema,
};
