import { LeadsRetentionTeamEntity } from '../entities/redshift/leads-retention-team.entity';
import { LeadsRetentionTeamRecord } from 'src/customers/domain/models/leads-retention-team.model';

class LeadsRetentionTeamDataMapper {
  toRecord(data: LeadsRetentionTeamEntity): LeadsRetentionTeamRecord {
    return new LeadsRetentionTeamRecord(
      data.user_id,
      data.assigned_rm_name,
      data.assignment_grouping,
      data.assignment_date,
      data.first_deposit_date,
      data.first_deposit_value_usd,
      data.second_deposit_date,
      data.cum_deposit_value_usd_after_second_deposit,
      data.leads_grouping,
      data.last_deposit_date,
      data.cum_deposit_value_usd_after_last_deposit,
      data.number_of_deposit_days,
    );
  }
}

export { LeadsRetentionTeamDataMapper };
