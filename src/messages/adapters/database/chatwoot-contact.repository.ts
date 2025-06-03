import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { contexts } from 'src/constants';
import {
  IContactDbRepository,
  SearchOptions,
} from 'src/messages/domain/messages.repository';
import {
  ChatwootContactPrincipal,
  ContactRecord,
} from 'src/messages/domain/models/contacts.model';
import { ChatwootContactEntity } from './entities/main/chatwoot-contact.entity';
import { CustomerEntity } from 'src/customers/adapters/database/entities/main/customer.entity';
import { MainCustomerPrincipal } from 'src/customers/domain/models/customer.model';
import { ChatwootContactMapper } from '../external/thirdparty/chatwoot-contact.mapper';

@Injectable()
export class ChatwootContactDbRepository implements IContactDbRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ChatwootContactMapper)
    private readonly mapper: ChatwootContactMapper,
  ) {}

  async create(
    userPrincipal: MainCustomerPrincipal,
    messageRecord: ContactRecord,
  ): Promise<ChatwootContactPrincipal> {
    const customerReference = this.db.getReference(
      CustomerEntity,
      userPrincipal.id,
    );

    const data = this.mapper.fromRecord(customerReference, messageRecord);

    this.db.create(ChatwootContactEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toPrincipal(data);
  }

  async delete(id: string): Promise<void> {
    const chatwootContact = this.db.getReference(ChatwootContactEntity, id);
    await this.db.remove(chatwootContact).flush();
  }

  async get(id: string): Promise<ChatwootContactEntity | null> {
    const chatwootContact = await this.db.findOne(ChatwootContactEntity, id);

    if (!chatwootContact) return null;
    return chatwootContact;
  }

  async search<T extends keyof ChatwootContactEntity>(
    options: SearchOptions<T>,
  ): Promise<ChatwootContactPrincipal[]> {
    const { filters = {}, orderBy = {}, limit, offset, fields } = options;
    const data = await this.db.find(ChatwootContactEntity, filters, {
      orderBy,
      limit,
      offset,
      fields,
      populate: ['customer'],
    });

    const res = data.map(x => this.mapper.toPrincipal(x));

    return res;
  }
}
