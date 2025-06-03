import { CURRENCY } from 'src/common/currency';
import { NOTE_CATEGORIES } from 'src/notes/domain/models/note.model';
interface IUserGenericAmountAndCountOutputMetricRes {
  name: string;
  period: string;
  number_of_customers: number;
  current_count: number;
  previous_count: number;
  count_change_percentage: number;
  current_amount: number;
  previous_amount: number;
  amount_change_percentage: number;
  currency: CURRENCY;
  start_date: Date;
  end_date: Date;
  target_count?: number;
  target_amount?: number;
}

interface IPaginatedUserGenericAmountAndCountOutputMetricRes {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: IUserGenericAmountAndCountOutputMetricRes[];
}

interface IUserGenericAmountOutputMetricRes {
  name: string;
  period: string;
  number_of_customers: number;
  current_amount: number;
  previous_amount: number;
  amount_change_percentage: number;
  currency: CURRENCY;
  start_date: Date;
  end_date: Date;
  target_amount?: number;
}

interface IPaginatedUserGenericAmountOutputMetricRes {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: IUserGenericAmountOutputMetricRes[];
}

interface IUserGenericCountOutputMetricRes {
  name: string;
  period: string;
  number_of_customers: number;
  current_count: number;
  previous_count: number;
  count_change_percentage: number;
  start_date: Date;
  end_date: Date;
  target_count?: number;
}

interface IPaginatedUserGenericCountOutputMetricRes {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
  data: IUserGenericCountOutputMetricRes[];
}

class UsersOutputMetricByManagerRes {
  constructor(
    public deposits: IUserGenericAmountAndCountOutputMetricRes[],
    public withdrawals: IUserGenericAmountAndCountOutputMetricRes[],
    public net_deposits: IUserGenericAmountOutputMetricRes[],
    public buy_trades: IUserGenericAmountAndCountOutputMetricRes[],
    public sell_trades: IUserGenericAmountAndCountOutputMetricRes[],
    public revenues: IUserGenericAmountOutputMetricRes[],
    public customer_sessions: IUserGenericCountOutputMetricRes[],
    public churns: IUserGenericCountOutputMetricRes[],
    public portfolios: IUserGenericAmountOutputMetricRes[],
  ) {}
}

class InviteUserRes {
  message!: string;
  status!: number;
}

class MonthlyAggregatedMetricRes {
  constructor(
    public name: string,
    public rm_id: string,
    public period: string,
    public number_of_customers: number,
    public amount: number,
    public currency: CURRENCY,
    public start_date: Date,
    public end_date: Date,
    public amount_change_percentage: number,
    public count?: number,
    public count_change_percentage?: number,
  ) {}
}

class PaginatedMonthlyAggregatedMetricRes {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: MonthlyAggregatedMetricRes[];
}

class RmsCustomerHistoryRes {
  rm_id!: string;
  rm_name!: string;
  customer_id!: number;
  assigned_at?: string;
  unassigned_at?: string;
}

class PaginatedRmsCustomerHistoryRes {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: RmsCustomerHistoryRes[];
}

class RmsNoteRes {
  id!: string;
  topic!: string;
  content!: string;
  categories!: NOTE_CATEGORIES[];
  created_at!: string;
  created_by!: string;
  updated_at!: string;
  updated_by!: string;
  rm_id!: string;
  rm_name!: string;
  customer_id?: number;
  customer_name?: string;
}

export {
  InviteUserRes,
  IUserGenericAmountAndCountOutputMetricRes,
  IPaginatedUserGenericAmountAndCountOutputMetricRes,
  IUserGenericAmountOutputMetricRes,
  IPaginatedUserGenericAmountOutputMetricRes,
  IUserGenericCountOutputMetricRes,
  IPaginatedUserGenericCountOutputMetricRes,
  UsersOutputMetricByManagerRes,
  PaginatedMonthlyAggregatedMetricRes,
  MonthlyAggregatedMetricRes,
  RmsCustomerHistoryRes,
  PaginatedRmsCustomerHistoryRes,
  RmsNoteRes,
};
