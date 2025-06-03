import { InjectEntityManager } from '@mikro-orm/nestjs';
import { EntityManager } from '@mikro-orm/postgresql';
import { Inject, Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import { contexts } from 'src/constants';
import {
  IAgentRepository,
  SearchOptions,
} from 'src/messages/domain/agents.repository';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { ChatwootAgentMapper } from './chatwoot-agent.mapper';
import { ChatwootAgentEntity } from './entities/main/chatwoot-agent.entity';
import { Agent, AgentRecord } from 'src/messages/domain/models/agents.model';

@Injectable()
export class ChatwootAgentRepository implements IAgentRepository {
  constructor(
    @InjectEntityManager(contexts.MAIN)
    private readonly db: EntityManager,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(ChatwootAgentMapper)
    private readonly mapper: ChatwootAgentMapper,
  ) {}

  async create(
    userPrincipal: UserPrincipal,
    agentRecord: AgentRecord,
  ): Promise<Agent> {
    const userReference = this.db.getReference(UserEntity, userPrincipal.id);

    const data = this.mapper.fromDomain(userReference, agentRecord);

    this.db.create(ChatwootAgentEntity, data);
    this.db.persist(data);
    await this.db.flush();

    return this.mapper.toPrincipal(data);
  }

  async delete(id: string): Promise<void> {
    const chatwootAgent = this.db.getReference(ChatwootAgentEntity, id);
    await this.db.remove(chatwootAgent).flush();
  }

  async get(id: string): Promise<Agent | null> {
    const chatwootAgent = await this.db.findOne(ChatwootAgentEntity, id);

    if (!chatwootAgent) return null;
    return this.mapper.toPrincipal(chatwootAgent);
  }

  async getByRmId(rmId: string): Promise<Agent | null> {
    const chatwootAgent = await this.db.findOne(ChatwootAgentEntity, {
      user: {
        id: rmId,
      },
    });

    if (!chatwootAgent) return null;
    return this.mapper.toPrincipal(chatwootAgent);
  }

  async search<T extends keyof ChatwootAgentEntity>(
    options: SearchOptions<T>,
  ): Promise<Agent[]> {
    const { filters = {}, orderBy = {}, limit, offset, fields } = options;
    const data = await this.db.find(ChatwootAgentEntity, filters, {
      orderBy,
      limit,
      offset,
      fields,
      populate: ['user'],
    });

    const res = data.map(x => this.mapper.toPrincipal(x));

    return res;
  }
}
