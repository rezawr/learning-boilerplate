import { OrderParams } from 'src/common/utils.repository';
import { ChatwootAgentEntity } from '../adapters/database/entities/main/chatwoot-agent.entity';
import { UserPrincipal } from 'src/users/domain/models/user.model';
import { Agent, AgentRecord } from './models/agents.model';

type QueryOperator<T> =
  | {
      $in?: T[];
    }
  | T;

type NestedFilter<T> = {
  [K in keyof T]?: T[K] extends object
    ? NestedFilter<T[K]>
    : QueryOperator<T[K]>;
};

interface FilterOptions {
  [key: string]: NestedFilter<
    string | number | boolean | Date | number[] | object
  >;
}

interface SearchOptions<T extends keyof ChatwootAgentEntity> {
  filters?: FilterOptions;
  orderBy?: OrderParams<ChatwootAgentEntity>;
  limit?: number;
  offset?: number;
  fields?: T[];
}

interface IAgentRepository {
  create(
    userPrincipal: UserPrincipal,
    agentRecord: AgentRecord,
  ): Promise<Agent>;

  delete(id: string): Promise<void>;

  get(id: string): Promise<Agent | null>;

  getByRmId(rmId: string): Promise<Agent | null>;

  search<T extends keyof ChatwootAgentEntity>(
    options: SearchOptions<T>,
  ): Promise<Agent[]>;
}

export type { IAgentRepository, SearchOptions };
