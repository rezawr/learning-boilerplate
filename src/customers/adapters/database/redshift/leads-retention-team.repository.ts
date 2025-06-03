import { EntityManager, RequestContext } from '@mikro-orm/core';
import { InjectEntityManager } from '@mikro-orm/nestjs';
import { Injectable, Inject } from '@nestjs/common';
import { contexts } from 'src/constants';
import { LeadsRetentionTeamDataMapper } from './leads-retention-team.mapper';
import { ILeadsRetentionTeamRepository } from 'src/customers/domain/leads-retention-team.repository';
import { PinoLogger } from 'nestjs-pino';
import { LeadsRetentionTeamRecord } from 'src/customers/domain/models/leads-retention-team.model';
import { LeadsRetentionTeamEntity } from '../entities/redshift/leads-retention-team.entity';

@Injectable()
export class LeadsRetentionTeamRepository
  implements ILeadsRetentionTeamRepository
{
  constructor(
    @InjectEntityManager(contexts.REDSHIFT)
    private readonly db: EntityManager,
    @Inject(LeadsRetentionTeamDataMapper)
    private readonly mapper: LeadsRetentionTeamDataMapper,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
  ) {}

  async list(): Promise<LeadsRetentionTeamRecord[]> {
    this.logger.info('Listing leads retention team');
    const data: LeadsRetentionTeamEntity[] = await new Promise(
      (resolve, reject) => {
        RequestContext.create(this.db, async () => {
          try {
            const result = await this.db.find(LeadsRetentionTeamEntity, {});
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
