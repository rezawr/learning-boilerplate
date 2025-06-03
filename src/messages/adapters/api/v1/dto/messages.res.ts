import { Temporal } from '@js-temporal/polyfill';
import { FileRes } from 'src/file/adapters/api/v1/dto/files.response';
import {
  Format,
  Type,
} from 'src/messages/adapters/database/entities/main/whatsapp-message-template-component.entity';
import {
  Category,
  Language,
  Status,
} from 'src/messages/adapters/database/entities/main/whatsapp-message-template.entity';

interface MessageTemplateRes {
  id: number;
  whatsapp_message_template_id: string;
  name: string;
  status: Status;
  category: Category;
  language: Language;
  allow_category_change: boolean;
  message_components: MessageComponents[];
}

interface PaginatedMessageTemplateRes {
  page_number?: number;
  page_size: number;
  total_pages?: number;
  total_records: number;
  data: MessageTemplateRes[];
}

interface MessageComponents {
  text: string;
  type: Type;
  example?: string[];
  format?: Format;
  buttons?: Button[];
  file: FileRes | null;
}

interface Button {
  type: string;
  text: string;
  phone_number?: string;
  url?: string;
}

interface MessageRes {
  id: string;
  broadcast_name: string;
  message_template: MessageTemplateRes;
  sender: string;
  sending_time: Temporal.Instant;
  recipients: MessageRecipientsRes[];
}

interface MessageRecipientsRes {
  id: string;
  user_id: number;
  name: string;
  phone_number: string;
  status: string;
}

interface PaginatedMessageRes {
  page_number: number;
  page_size: number;
  total_pages: number;
  total_records: number;
  data: MessageRes[];
}

export {
  MessageRes,
  MessageTemplateRes,
  PaginatedMessageTemplateRes,
  PaginatedMessageRes,
  MessageRecipientsRes,
};
