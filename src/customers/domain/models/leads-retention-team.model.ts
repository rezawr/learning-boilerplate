class LeadsRetentionTeamRecord {
  constructor(
    public user_id: number,
    public assigned_rm_name: string,
    public assignment_grouping?: number,
    public assignment_date?: Date,
    public first_deposit_date?: Date,
    public first_deposit_value_usd?: number,
    public second_deposit_date?: Date,
    public cum_deposit_value_usd_after_second_deposit?: number,
    public leads_grouping?: string,
    public last_deposit_date?: Date,
    public cum_deposit_value_usd_after_last_deposit?: number,
    public number_of_deposit_days?: number,
  ) {}
}

export { LeadsRetentionTeamRecord };
