import { EntityManager, RequestContext } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Injectable, Inject } from '@nestjs/common';
import { contexts } from 'src/constants';
import { LeadsPriorityTeamDataMapper } from './leads-priority-team.mapper';
import { ILeadsPriorityTeamRepository } from 'src/customers/domain/leads-priority-team.repository';
import { PinoLogger } from 'nestjs-pino';
import { LeadsPriorityTeamRecord } from 'src/customers/domain/models/leads-priority-team.model';
import { LeadsPriorityTeamEntity } from '../entities/redshift/leads-priority-team.entity';

@Injectable()
export class LeadsPriorityTeamRepository
  implements ILeadsPriorityTeamRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(LeadsPriorityTeamDataMapper)
    private readonly mapper: LeadsPriorityTeamDataMapper,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
  ) {}

  async list(): Promise<LeadsPriorityTeamRecord[]> {
    this.logger.info('Listing leads priority team');
    const data: LeadsPriorityTeamEntity[] = await new Promise(
      (resolve, reject) => {
        RequestContext.create(this.db, async () => {
          try {
            const result = await this.db.find(LeadsPriorityTeamEntity, {});
            resolve(result);
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    return data.map(x => this.mapper.toRecord(x));
  }
}
