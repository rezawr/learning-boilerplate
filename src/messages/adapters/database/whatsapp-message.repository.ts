import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { contexts } from 'src/constants';
import {
  IWhatsappMessageDbRepository,
  SearchOptionsWhatsappMessage as searchOption,
} from 'src/messages/domain/messages.repository';
import { TemplatePrincipal } from 'src/messages/domain/models/whatsapp-template.model';
import { WhatsappMessageMapper } from './whatsapp-message.mapper';
import {
  MessagePrincipal,
  MessageRecord,
  PaginatedMessagePrincipal,
} from 'src/messages/domain/models/message.model';
import { WhatsappMessageEntity } from './entities/main/whatsapp-message.entity';
import { WhatsappMessageRecipientEntity } from './entities/main/whatsapp-message-recipient.entity';
import { WhatsappMessageTemplateEntity } from './entities/main/whatsapp-message-template.entity';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';

@Injectable()
export class WhatsappMessageRepository implements IWhatsappMessageDbRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(WhatsappMessageMapper)
    private readonly mapper: WhatsappMessageMapper,
  ) {}

  async create(
    messageTemplatePrincipal: TemplatePrincipal,
    messageRecord: MessageRecord,
  ): Promise<MessagePrincipal> {
    if (!messageTemplatePrincipal.id)
      throw new Error('template id is not found in template principal');
    const messageTemplateReference = this.db.getReference(
      WhatsappMessageTemplateEntity,
      messageTemplatePrincipal.id,
    );

    const customerReference: CustomerEntity[] = [];
    messageRecord.messageRecipientsPrincipal?.forEach(item => {
      if (!customerReference[item.record.customerId]) {
        customerReference[item.record.customerId] = this.db.getReference(
          CustomerEntity,
          item.record.customerId,
        );
      }
    });

    const data = await this.mapper.fromDomain(
      messageTemplateReference,
      messageRecord,
      customerReference,
    );

    this.db.create(WhatsappMessageEntity, data);
    this.db.persist(data);
    await this.db.flush();

    /**
     * TODO:
     *
     * Found an anomaly here, the ORM should create the child entity in a single
     * create function, but in this case, the ORM doesnt create any child entity. It may be
     * caused by using one to many and many to one relationship in a single table.
     *
     */
    data.recipients.getItems().forEach(async item => {
      this.db.create(WhatsappMessageRecipientEntity, item);
      this.db.persist(item);
    });

    await this.db.flush();

    const messagePrincipal = this.mapper.toDomain(data.id, data);
    return messagePrincipal;
  }

  async search<T extends keyof WhatsappMessageEntity>(
    options: searchOption<T>,
  ): Promise<PaginatedMessagePrincipal> {
    const { filters = {}, orderBy = {}, limit, offset } = options;
    const [data, totalRecord] = await this.db.findAndCount(
      WhatsappMessageEntity,
      filters ?? {},
      {
        orderBy,
        limit,
        offset: offset,
        populate: [
          'messageTemplate',
          'messageTemplate.messageComponents',
          'messageTemplate.messageComponents.messageButtons',
          'recipients',
        ],
      },
    );

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecord / limit);

    const res = data.map(x => this.mapper.toResponse(x, x.messageTemplate));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecord,
      data: res,
    };
  }
}
