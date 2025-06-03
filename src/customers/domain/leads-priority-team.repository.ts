import { LeadsPriorityTeamRecord } from 'src/customers/domain/models/leads-priority-team.model';

interface ILeadsPriorityTeamRepository {
  list(): Promise<LeadsPriorityTeamRecord[]>;
}

export type { ILeadsPriorityTeamRepository };
