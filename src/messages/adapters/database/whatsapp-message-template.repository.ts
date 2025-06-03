import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { contexts } from 'src/constants';
import {
  IWhatsappMessageTemplateDbRepository,
  SearchOptionsWhatsappTemplate as searchOption,
} from 'src/messages/domain/messages.repository';
import {
  PaginatedTemplatePrincipal,
  TemplatePrincipal,
} from 'src/messages/domain/models/whatsapp-template.model';
import { WhatsappMessageTemplateEntity } from './entities/main/whatsapp-message-template.entity';
import { WhatsappMessageTemplateMapper } from './whatsapp-message-template.mapper';
import { File } from 'src/file/domain/models/files.model';
import { FilesEntity } from 'src/file/adapters/database/entities/main/files.entity';

@Injectable()
export class WhatsappMessageTemplateRepository
  implements IWhatsappMessageTemplateDbRepository
{
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(WhatsappMessageTemplateMapper)
    private readonly mapper: WhatsappMessageTemplateMapper,
  ) {}

  async create(
    templatePrincipal: TemplatePrincipal,
    fileReference?: File,
  ): Promise<TemplatePrincipal> {
    const file = fileReference
      ? await this.db.getReference(FilesEntity, fileReference.principal.id)
      : undefined;
    const data = await this.mapper.fromDomain(templatePrincipal, file);

    this.db.create(WhatsappMessageTemplateEntity, data);
    this.db.persist(data);
    await this.db.flush();

    const record = this.mapper.toDomain(data.id, data);
    return record;
  }

  async get(id: number): Promise<TemplatePrincipal | null> {
    const data = await this.db.findOne(WhatsappMessageTemplateEntity, id, {
      populate: ['messageComponents', 'messageComponents.messageButtons'],
    });
    if (!data) return null;

    return this.mapper.toDomain(data.id, data);
  }

  async search<T extends keyof WhatsappMessageTemplateEntity>(
    options: searchOption<T>,
  ): Promise<PaginatedTemplatePrincipal> {
    const {
      filters = {},
      orderBy = {
        id: 'DESC',
      },
      limit,
      offset,
      fields,
    } = options;

    const [data, totalRecord] = await this.db.findAndCount(
      WhatsappMessageTemplateEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
        populate: [
          'messageComponents',
          'messageComponents.messageButtons' as any,
          'messageComponents.file',
        ],
      },
    );

    const pageNumber = offset / limit + 1;
    const pageSize = data.length;
    const totalPages = Math.ceil(totalRecord / limit);

    const res = data.map(x => this.mapper.toDomain(x.id, x));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecord,
      data: res,
    };
  }

  async update(
    id: number,
    principal: TemplatePrincipal,
  ): Promise<TemplatePrincipal> {
    const v2 = this.mapper.fromDomainWithoutChangeComponent(principal);
    const v1 = this.db.getReference(WhatsappMessageTemplateEntity, id);
    v2.id = v1.id;

    this.db.upsert(WhatsappMessageTemplateEntity, v2);
    await this.db.flush();

    return this.mapper.toDomain(v2.id, v2);
  }
}
