import { CustomerRes } from 'src/customers/adapters/api/v1/dto/customer.res';
import { CURRENCY } from 'src/common/currency';
import {
  CALL_RESULT,
  CALL_STATUS,
} from 'src/call-logs/domain/models/call-logs.model';

class UserOutputMetricsRes {
  deposit!: GenericAmountAndCountOutputMetricRes;
  withdrawal!: GenericAmountAndCountOutputMetricRes;
  buy_trade!: GenericAmountAndCountOutputMetricRes;
  sell_trade!: GenericAmountAndCountOutputMetricRes;
  net_deposit!: GenericAmountOutputMetricRes;
}

class DailyAggregatedMetricRes {
  constructor(
    public name: string,
    public period: string,
    public number_of_customers: number,
    public amount: number,
    public currency: CURRENCY,
    public date: Date,
    public count?: number,
  ) {}
}

class DailyAggregatedPropertiesMetricRes {
  constructor(
    public name: string,
    public total_amount: number,
    public currency: CURRENCY,
    public from_date?: Date,
    public to_date?: Date,
    public total_count?: number,
  ) {}
}

class PaginatedDailyAggregatedMetricRes {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: DailyAggregatedMetricRes[];
}

class DailyClientMetricRes {
  constructor(
    public customer_id: number,
    public customer_name: string,
    public amount: number,
    public currency: CURRENCY,
    public date: Date,
    public count?: number,
  ) {}
}

class PaginatedDailyClientMetricRes {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: DailyClientMetricRes[];
}

class GenericAmountAndCountOutputMetricRes {
  constructor(
    public name: string,
    public period: string,
    public number_of_customers: number,
    public current_count: number,
    public previous_count: number,
    public count_change_percentage: number,
    public current_amount: number,
    public previous_amount: number,
    public amount_change_percentage: number,
    public currency: CURRENCY,
    public start_date: Date,
    public end_date: Date,
    public target_count?: number,
    public target_amount?: number,
  ) {}
}

class GenericAmountOutputMetricRes {
  constructor(
    public name: string,
    public period: string,
    public number_of_customers: number,
    public current_amount: number,
    public currency: CURRENCY,
    public start_date: Date,
    public end_date: Date,
    public previous_amount?: number,
    public amount_change_percentage?: number,
    public target_count?: number,
    public target_amount?: number,
  ) {}
}

class CustomerRmAssignmentRes {
  id!: string;
  name?: string;
  assigned_at?: string;
}

class PaginatedCustomersRes {
  pageNumber!: number;
  pageSize!: number;
  totalPages!: number;
  totalRecords!: number;
  data!: CustomerRes[];
}

interface IUserGenericAmountOutputMetricRes {
  name: string;
  period: string;
  number_of_customers: number;
  current_amount: number;
  currency: CURRENCY;
  start_date: Date;
  end_date: Date;
}

interface IPaginatedUserGenericAmountOutputMetricRes {
  page_number: number;
  page_size: number;
  total_pages: number;
  total_records: number;
  data: IUserGenericAmountOutputMetricRes[];
}

interface IStatusDetailsRes {
  status: string;
  status_created_at: string;
}

interface IStatusHistoryRes extends IStatusDetailsRes {
  id: number;
  user_id: string;
}

interface IRemarksRes {
  remarks: string[];
}

interface IPaginatedStatusHistoryRes {
  page_number: number;
  page_size: number;
  total_pages: number;
  total_records: number;
  data: IStatusHistoryRes[];
}

interface ICallDateDetailsRes {
  call_start_date: string;
  call_end_date: string;
  duration_in_minutes: number;
  call_status: string;
}

interface ICallDateHistoryRes extends ICallDateDetailsRes {
  id: number;
  user_id: string;
  created_at: Date;
}

interface IPaginatedCallHistoryRes {
  page_number: number;
  page_size: number;
  total_pages: number;
  total_records: number;
  data: ICallDateHistoryRes[];
}

interface CallLogsStatisticsRes {
  rm_id: string;
  rm_name: string;
  from_date?: string;
  to_date?: string;
  total_calls: number;
  call_results: Record<CALL_RESULT, number>;
  call_status_counts: Record<CALL_STATUS, number>;
}

export {
  UserOutputMetricsRes,
  DailyAggregatedMetricRes,
  GenericAmountAndCountOutputMetricRes,
  GenericAmountOutputMetricRes,
  PaginatedCustomersRes,
  IPaginatedUserGenericAmountOutputMetricRes,
  PaginatedDailyAggregatedMetricRes,
  IStatusDetailsRes,
  IStatusHistoryRes,
  IPaginatedStatusHistoryRes,
  ICallDateDetailsRes,
  ICallDateHistoryRes,
  IPaginatedCallHistoryRes,
  DailyClientMetricRes,
  PaginatedDailyClientMetricRes,
  IRemarksRes,
  CustomerRmAssignmentRes,
  DailyAggregatedPropertiesMetricRes,
  CallLogsStatisticsRes,
};
