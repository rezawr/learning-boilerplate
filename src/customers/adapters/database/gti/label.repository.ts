import { Inject, Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { contexts } from '../../../../constants';
import { EntityManager } from '@mikro-orm/core';
import { ILabelRepository } from 'src/customers/domain/label.repository';
import { LabelPrincipal } from 'src/customers/domain/models/label.model';
import { LabelDataMapper } from './label.mapper';
import { LabelEntity } from '../entities/gti/label.entity';

@Injectable()
export class LabelRepository implements ILabelRepository {
  constructor(
    @InjectEntityManager(contexts.GTI)
    private readonly db: EntityManager,
    @Inject(LabelDataMapper)
    private readonly mapper: LabelDataMapper,
  ) {}

  async search(
    limit?: number | undefined,
    skip?: number | undefined,
    filters?: any,
  ): Promise<LabelPrincipal[]> {
    const r = await this.db.find(LabelEntity, filters ?? {}, {
      limit: limit,
      offset: skip,
    });
    return r.map(x => this.mapper.toPrincipal(x));
  }
}
