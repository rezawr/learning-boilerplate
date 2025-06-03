import { Module } from '@nestjs/common';
import { ChatwootContactRepository } from './adapters/external/thirdparty/chatwoot-contact.repository';
import { MessageService } from './domain/messages.service';
import { ChatwootContactDbRepository } from './adapters/database/chatwoot-contact.repository';
import { CustomersModule } from 'src/customers/customers.module';
import { MessagesV1Controller } from './adapters/api/v1/messages.controller';
import { ChatwootContactMapper } from './adapters/external/thirdparty/chatwoot-contact.mapper';
import { UsersModule } from 'src/users/users.module';
import { ChatwootAgentRepository } from './adapters/database/chatwoot-agent.repository';
import { ChatwootAgentMapper } from './adapters/database/chatwoot-agent.mapper';
import { ContactService } from './domain/contacts.service';
import { WhatsappMessageTemplateRepository } from './adapters/external/thirdparty/whatsapp-message.repository';
import { MessagesApiV1Mapper } from './adapters/api/v1/messages.mapper';
import { WhatsappMessageTemplateMapper } from './adapters/database/whatsapp-message-template.mapper';
import { WhatsappMessageTemplateRepository as WhatsappMessageTemplateDbRepository } from './adapters/database/whatsapp-message-template.repository';
import { WhatsappMessageMapper } from './adapters/database/whatsapp-message.mapper';
import { WhatsappMessageRepository } from './adapters/database/whatsapp-message.repository';
import { FilesModule } from 'src/file/file.module';

@Module({
  imports: [CustomersModule, UsersModule, FilesModule],
  providers: [
    ChatwootContactRepository,
    ChatwootContactDbRepository,
    ChatwootAgentRepository,
    WhatsappMessageTemplateRepository,
    WhatsappMessageTemplateDbRepository,
    WhatsappMessageRepository,

    MessageService,
    ContactService,

    ChatwootContactMapper,
    ChatwootAgentMapper,
    MessagesApiV1Mapper,
    WhatsappMessageTemplateMapper,
    WhatsappMessageMapper,
  ],
  exports: [
    ChatwootContactRepository,
    ChatwootContactDbRepository,
    ChatwootAgentRepository,
    WhatsappMessageTemplateRepository,
    WhatsappMessageTemplateDbRepository,
    WhatsappMessageRepository,

    MessageService,
    ContactService,

    ChatwootContactMapper,
    ChatwootAgentMapper,
    MessagesApiV1Mapper,
    WhatsappMessageTemplateMapper,
    WhatsappMessageMapper,
  ],
  controllers: [MessagesV1Controller],
})
export class MessagesModule {}
