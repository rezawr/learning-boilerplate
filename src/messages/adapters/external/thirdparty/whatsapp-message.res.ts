import {
  Category,
  Status,
} from '../../database/entities/main/whatsapp-message-template.entity';

interface MessageTemplate {
  id: string;
  name: string;
  status: Status;
  category: Category;
}

interface MessageTemplatePagination {
  data: MessageTemplate[];
  paging: {
    cursor: {
      before: string;
      after: string;
    };
  };
}

export { MessageTemplate, MessageTemplatePagination };
