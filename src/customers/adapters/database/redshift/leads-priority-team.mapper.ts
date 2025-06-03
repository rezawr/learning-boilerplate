import { LeadsPriorityTeamEntity } from '../entities/redshift/leads-priority-team.entity';
import { LeadsPriorityTeamRecord } from 'src/customers/domain/models/leads-priority-team.model';

class LeadsPriorityTeamDataMapper {
  toRecord(data: LeadsPriorityTeamEntity): LeadsPriorityTeamRecord {
    return new LeadsPriorityTeamRecord(
      data.user_id,
      data.assigned_rm_name,
      data.assignment_grouping,
      data.assignment_date,
      data.first_1k_deposit_date,
      data.last_deposit_date,
      data.cum_deposit_value_usd_after_last_deposit,
      data.number_of_deposit_days,
      data.portfolio_value_usd,
    );
  }
}

export { LeadsPriorityTeamDataMapper };
