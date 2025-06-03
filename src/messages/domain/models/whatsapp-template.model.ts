import { File as FileDomain } from 'src/file/domain/models/files.model';
import {
  Category,
  Language,
  Status,
} from 'src/messages/adapters/database/entities/main/whatsapp-message-template.entity';

enum TemplateCategory {
  AUTHENTICATION = 'AUTHENTICATION',
  MARKETING = 'MARKETING',
  UTILIT = 'UTILITY',
}

enum TemplateLanguage {
  id = 'id',
  en_US = 'en_US',
}

enum WHATSAPP_TEMPLATE_FILTERED_COLUMN {
  CATEGORY = 'category',
  STATUS = 'status',
  NAME = 'name',
  LANGUAGE = 'language',
  CREATED_AT = 'created_at',
  UPDATED_AT = 'updated_at',
}

class TemplateRecord {
  constructor(
    public status: Status,
    public name: string,
    public category: Category,
    public language: Language,
    public allowCategoryChange: boolean,
    public messageComponents: TemplateComponentRecord[],
  ) {}
}

class TemplateComponentRecord {
  constructor(
    public type: string,
    public text: string,
    public format?: string,
    public example?: string[],
    public buttons?: TemplateComponentButtonRecord[],
    public fileId?: string,
    public file?: FileDomain,
  ) {}
}

class TemplateComponentButtonRecord {
  constructor(
    public type: string,
    public text: string,
    public phone_number?: string, // is need if the button type is phone number
    public url?: string, // is need if the button type is url
    public example?: string[], // example is only used if in the url contains variable
  ) {}
}

class TemplatePrincipal {
  constructor(
    public whatsappMessageTemplateId: string,
    readonly record: TemplateRecord,
    readonly id?: number,
  ) {}
}

interface PaginatedTemplatePrincipal {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: TemplatePrincipal[];
}

export {
  TemplateCategory,
  TemplateLanguage,
  WHATSAPP_TEMPLATE_FILTERED_COLUMN,
  TemplateRecord,
  TemplateComponentRecord,
  TemplateComponentButtonRecord,
  TemplatePrincipal,
  PaginatedTemplatePrincipal,
};
