class DepositInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  count_weekly_deposits!: number;
  prev_count_weekly_deposits!: number;
  perc_count_weekly_deposits_change!: number;
  weekly_deposit_value_usd!: number;
  prev_weekly_deposit_value_usd!: number;
  perc_weekly_deposit_value_usd_change!: number;

  static fields(): (keyof DepositInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'count_weekly_deposits',
      'prev_count_weekly_deposits',
      'perc_count_weekly_deposits_change',
      'weekly_deposit_value_usd',
      'prev_weekly_deposit_value_usd',
      'perc_weekly_deposit_value_usd_change',
    ];
  }
}

class WithdrawalInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  count_weekly_withdrawals!: number;
  prev_count_weekly_withdrawals!: number;
  perc_count_weekly_withdrawals_change!: number;
  weekly_withdrawal_value_usd!: number;
  prev_weekly_withdrawal_value_usd!: number;
  perc_weekly_withdrawal_value_usd_change!: number;

  static fields(): (keyof WithdrawalInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'count_weekly_withdrawals',
      'prev_count_weekly_withdrawals',
      'perc_count_weekly_withdrawals_change',
      'weekly_withdrawal_value_usd',
      'prev_weekly_withdrawal_value_usd',
      'perc_weekly_withdrawal_value_usd_change',
    ];
  }
}

class NetDepositInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  weekly_net_deposit_value_usd!: number;
  prev_weekly_net_deposit_value_usd!: number;
  perc_weekly_net_deposit_value_usd_change!: number;

  static fields(): (keyof NetDepositInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'weekly_net_deposit_value_usd',
      'prev_weekly_net_deposit_value_usd',
      'perc_weekly_net_deposit_value_usd_change',
    ];
  }
}

class BuyTradeInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  count_weekly_buy_trades!: number;
  prev_count_weekly_buy_trades!: number;
  perc_count_weekly_buy_trades_change!: number;
  weekly_buy_trade_value_usd!: number;
  prev_weekly_buy_trade_value_usd!: number;
  perc_weekly_buy_trade_value_usd_change!: number;

  static fields(): (keyof BuyTradeInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'count_weekly_buy_trades',
      'prev_count_weekly_buy_trades',
      'perc_count_weekly_buy_trades_change',
      'weekly_buy_trade_value_usd',
      'prev_weekly_buy_trade_value_usd',
      'perc_weekly_buy_trade_value_usd_change',
    ];
  }
}

class SellTradeInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  count_weekly_sell_trades!: number;
  prev_count_weekly_sell_trades!: number;
  perc_count_weekly_sell_trades_change!: number;
  weekly_sell_trade_value_usd!: number;
  prev_weekly_sell_trade_value_usd!: number;
  perc_weekly_sell_trade_value_usd_change!: number;

  static fields(): (keyof SellTradeInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'count_weekly_sell_trades',
      'prev_count_weekly_sell_trades',
      'perc_count_weekly_sell_trades_change',
      'weekly_sell_trade_value_usd',
      'prev_weekly_sell_trade_value_usd',
      'perc_weekly_sell_trade_value_usd_change',
    ];
  }
}

class PortfolioInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  portfolio_value_usd_end_of_week!: number;
  prev_portfolio_value_usd_end_of_week!: number;
  perc_portfolio_value_usd_end_of_week_change!: number;

  static fields(): (keyof PortfolioInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'portfolio_value_usd_end_of_week',
      'prev_portfolio_value_usd_end_of_week',
      'perc_portfolio_value_usd_end_of_week_change',
    ];
  }
}

class RevenueInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  weekly_total_revenue_usd!: number;
  prev_weekly_total_revenue_usd!: number;
  perc_weekly_total_revenue_usd_change!: number;

  static fields(): (keyof RevenueInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'weekly_total_revenue_usd',
      'prev_weekly_total_revenue_usd',
      'perc_weekly_total_revenue_usd_change',
    ];
  }
}

class ChurnInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  total_churn_users!: number;
  prev_total_churn_users!: number;
  perc_total_churn_users_change!: number;

  static fields(): (keyof ChurnInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'total_churn_users',
      'prev_total_churn_users',
      'perc_total_churn_users_change',
    ];
  }
}

class CustomerSessionInformationDTO {
  rm_id!: string;
  rm_name!: string;
  week_id!: Date;
  total_users_count!: number;
  avg_weekly_session_length_second!: number;
  prev_avg_weekly_session_length_second!: number;
  perc_avg_weekly_session_length_second_change!: number;

  static fields(): (keyof CustomerSessionInformationDTO)[] {
    return [
      'rm_id',
      'rm_name',
      'week_id',
      'total_users_count',
      'avg_weekly_session_length_second',
      'prev_avg_weekly_session_length_second',
      'perc_avg_weekly_session_length_second_change',
    ];
  }
}

export {
  DepositInformationDTO,
  WithdrawalInformationDTO,
  NetDepositInformationDTO,
  BuyTradeInformationDTO,
  SellTradeInformationDTO,
  PortfolioInformationDTO,
  RevenueInformationDTO,
  ChurnInformationDTO,
  CustomerSessionInformationDTO,
};
