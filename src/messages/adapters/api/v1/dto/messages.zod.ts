import { advanceQueryReqSchema } from 'src/common/common.zod';
import {
  TemplateCategory,
  TemplateLanguage,
  WHATSAPP_TEMPLATE_FILTERED_COLUMN,
} from 'src/messages/domain/models/whatsapp-template.model';
import { z } from 'zod';

const exampleTextSchema = z.object({
  header_text: z.array(z.string()).optional(),
  header_handle: z.string().optional(),
  body_text: z.array(z.string()).optional(),
});

const buttonSchema = z.object({
  type: z.enum(['PHONE_NUMBER', 'URL', 'QUICK_REPLY']),
  text: z.string().max(25),
  phone_number: z.string().optional(),
  url: z.string().optional(),
  example: z.array(z.string()).optional(),
});

const templateComponentSchema = z.object({
  type: z.enum(['HEADER', 'BODY', 'FOOTER', 'BUTTONS']),
  text: z.string().max(1024).optional(),
  format: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT']).optional(),
  example_text: exampleTextSchema.optional(),
  buttons: z.array(buttonSchema).optional(),
});

const createWhatsappTemplateSchema = z.object({
  name: z.string().max(512),
  category: z.nativeEnum(TemplateCategory),
  language: z.nativeEnum(TemplateLanguage),
  template_components: z.array(templateComponentSchema),
  allow_category_change: z.boolean().optional(),
});

const searchMessageTemplateAdvanceReqSchema = advanceQueryReqSchema(
  z.union([
    z.literal('status'),
    z.literal('-status'),
    z.literal('category'),
    z.literal('-category'),
  ]),
  z.nativeEnum(WHATSAPP_TEMPLATE_FILTERED_COLUMN),
);

const searchMessageReqSchema = z.object({
  limit: z.number().min(1),
  page: z.number().min(1),
});

export {
  createWhatsappTemplateSchema,
  searchMessageTemplateAdvanceReqSchema,
  searchMessageReqSchema,
};
