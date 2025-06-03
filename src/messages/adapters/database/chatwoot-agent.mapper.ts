import { Injectable } from '@nestjs/common';
import { ChatwootAgentEntity } from './entities/main/chatwoot-agent.entity';
import { Agent, AgentRecord } from 'src/messages/domain/models/agents.model';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';
import { Temporal } from '@js-temporal/polyfill';
import { agent } from '@figuro/chatwoot-sdk';
import { ChatwootAgentRecord } from '../external/thirdparty/chatwoot-agent.res';

@Injectable()
export class ChatwootAgentMapper {
  toRecord(entity: ChatwootAgentEntity): AgentRecord {
    return new AgentRecord(
      entity.chatwootAgentId,
      Temporal.Instant.fromEpochMilliseconds(entity.createdAt.valueOf()),
      Temporal.Instant.fromEpochMilliseconds(entity.updatedAt.valueOf()),
    );
  }

  fromDomain(
    userReference: UserEntity,
    domain: AgentRecord,
  ): ChatwootAgentEntity {
    const entity = new ChatwootAgentEntity();
    entity.user = userReference;
    entity.chatwootAgentId = domain.chatwootAgentId;
    entity.createdAt = new Date(domain.createdAt.epochMilliseconds);
    entity.updatedAt = new Date(domain.updatedAt.epochMilliseconds);

    return entity;
  }

  fromChatwootAgentRecord(data: agent): ChatwootAgentRecord {
    if (!data.id) {
      throw new Error('id is not found in agent entity from chatwoot');
    }

    return new ChatwootAgentRecord(data.id, data.name, data.email, data.role);
  }

  toPrincipal(entity: ChatwootAgentEntity): Agent {
    return new Agent(entity.user, this.toRecord(entity));
  }
}
