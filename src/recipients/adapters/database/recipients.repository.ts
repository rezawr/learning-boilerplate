import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { RecipientsDataMapper } from './recipients.mapper';
import { IRecipientsRepository } from '../../domain/recipients.repository';
import {
  PaginatedRecipientsPrincipal,
  RecipientsPrincipal,
  RecipientsRecord,
} from '../../domain/models/recipients.model';
import { RecipientsEntity } from './entities/main/recipients.entity';
import { SearchOptions } from 'src/common/utils.repository';

@Injectable()
export class RecipientsRepository implements IRecipientsRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(RecipientsDataMapper)
    private readonly mapper: RecipientsDataMapper,
  ) {}

  async create(recipients: RecipientsRecord): Promise<RecipientsPrincipal> {
    const data = this.mapper.toEntity(recipients);

    this.db.create(RecipientsEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toDomain(data.id, data);
  }

  async get(id: string): Promise<RecipientsPrincipal | null> {
    const recipients = await this.db.findOne(RecipientsEntity, id);
    if (!recipients) return null;
    const principal = this.mapper.toDomain(recipients?.id, recipients);
    return principal;
  }

  async search(
    options: SearchOptions<RecipientsEntity>,
  ): Promise<PaginatedRecipientsPrincipal> {
    const { filters = {}, orderBy, limit, offset, fields } = options;

    const [data, totalRecords] = await this.db.findAndCount(
      RecipientsEntity,
      filters,
      {
        orderBy,
        limit,
        offset,
        fields,
        populate: ['customerRecipients'],
      },
    );

    const pageNumber = offset && limit ? offset / limit + 1 : 1;
    const pageSize = data.length;
    const totalPages = limit ? Math.ceil(totalRecords / limit) : 0;
    const principals = data.map(d => this.mapper.toDomain(d.id, d));

    return {
      pageNumber: pageNumber,
      pageSize: pageSize,
      totalPages: totalPages,
      totalRecords: totalRecords,
      data: principals,
    };
  }
}
