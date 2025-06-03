import { LeadsRetentionTeamRecord } from 'src/customers/domain/models/leads-retention-team.model';

interface ILeadsRetentionTeamRepository {
  list(): Promise<LeadsRetentionTeamRecord[]>;
}

export type { ILeadsRetentionTeamRepository };
