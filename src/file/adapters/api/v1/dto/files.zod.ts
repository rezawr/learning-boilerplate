import { z } from 'zod';

const uploadFilesSchema = z.object({
  file: z.object({
    fieldname: z.string(),
    originalname: z.string(),
    encoding: z.string(),
    mimetype: z.string(),
    size: z.number(),
    buffer: z.instanceof(Buffer),
  }),
  type: z.string(),
});

export { uploadFilesSchema };
