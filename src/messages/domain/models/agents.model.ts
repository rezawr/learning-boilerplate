import { Temporal } from '@js-temporal/polyfill';
import { UserEntity } from 'src/users/adapters/database/entities/main/user.entity';

class Agent {
  constructor(
    public user: UserEntity,
    public record: AgentRecord,
  ) {}
}

class AgentRecord {
  constructor(
    public chatwootAgentId: number,
    public createdAt: Temporal.Instant,
    public updatedAt: Temporal.Instant,
  ) {}
}

export { Agent, AgentRecord };
