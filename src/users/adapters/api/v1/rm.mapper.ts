import { Injectable } from '@nestjs/common';
import {
  DailyClientMetricRes,
  DailyAggregatedMetricRes,
  GenericAmountAndCountOutputMetricRes,
  GenericAmountOutputMetricRes,
  IStatusHistoryRes,
  UserOutputMetricsRes,
  CustomerRmAssignmentRes,
  ICallDateHistoryRes,
} from './dto/rm.res';
import {
  GenericAmountAndCountOutputMetricRecord,
  GenericOutputMetricPrincipal,
  GenericAmountOutputMetricRecord,
  DailyOutputMetricRecord,
  MonthlyAggregatedMetricRecord,
} from 'src/performances/domain/models/output-metric-performance.model';
import { StatusLogPrincipal } from 'src/customer-status-logs/domain/models/status-log.model';
import { CallLogsPrincipal } from 'src/call-logs/domain/models/call-logs.model';
import { DailyClientMetricRecord } from 'src/performances/domain/models/client-metric-performance.model';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';
import { MonthlyAggregatedMetricRes } from './dto/manager.res';
import { GtiCustomerPrincipal } from 'src/customers/domain/models/customer.model';
import { ClientInformationRes } from './dto/user.res';

@Injectable()
export class RmApiV1Mapper {
  toUserOutputMetricsToResponse(
    principal: GenericOutputMetricPrincipal,
  ): UserOutputMetricsRes {
    return {
      deposit: this.toGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.deposit,
      ),
      withdrawal: this.toGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.withdrawal,
      ),
      buy_trade: this.toGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.buyTrade,
      ),
      sell_trade: this.toGenericAmountAndCountOutputMetricRes(
        principal.userName,
        principal.record.sellTrade,
      ),
      net_deposit: this.toGenericAmountOutputMetricRes(
        principal.userName,
        principal.record.netDeposit,
      ),
    };
  }

  toGenericAmountAndCountOutputMetricRes(
    name: string,
    metric: GenericAmountAndCountOutputMetricRecord,
  ): GenericAmountAndCountOutputMetricRes {
    return {
      name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      current_count: metric.currentCount,
      previous_count: metric.previousCount,
      count_change_percentage: metric.countChangePercentage,
      current_amount: metric.currentAmount,
      previous_amount: metric.previousAmount,
      amount_change_percentage: metric.amountChangePercentage,
      currency: metric.currency,
      start_date: metric.startDate,
      end_date: metric.endDate,
      target_count: metric.targetCount ?? 0,
      target_amount: metric.targetAmount ?? 0,
    };
  }

  toGenericAmountOutputMetricRes(
    name: string,
    metric: GenericAmountOutputMetricRecord,
  ): GenericAmountOutputMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      current_amount: metric.currentAmount,
      // previous_amount: metric.previousAmount,
      // amount_change_percentage: metric.amountChangePercentage,
      currency: metric.currency,
      start_date: metric.startDate,
      end_date: metric.endDate,
      // target_amount: metric.targetAmount,
    };
  }

  toDailyNetDepositRes(
    name: string,
    metric: DailyOutputMetricRecord,
  ): DailyAggregatedMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.netDepositAmount,
      currency: metric.currency,
      date: metric.date,
    };
  }
  toDailyDepositRes(
    name: string,
    metric: DailyOutputMetricRecord,
  ): DailyAggregatedMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.depositAmount,
      currency: metric.currency,
      count: metric.depositCount,
      date: metric.date,
    };
  }
  toDailyBuyTradeRes(
    name: string,
    metric: DailyOutputMetricRecord,
  ): DailyAggregatedMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.buyTradeAmount,
      currency: metric.currency,
      count: metric.buyTradeCount,
      date: metric.date,
    };
  }
  toDailySellTradeRes(
    name: string,
    metric: DailyOutputMetricRecord,
  ): DailyAggregatedMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.sellTradeAmount,
      currency: metric.currency,
      count: metric.sellTradeAmount,
      date: metric.date,
    };
  }
  toDailyWithdrawalRes(
    name: string,
    metric: DailyOutputMetricRecord,
  ): DailyAggregatedMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.withdrawalAmount,
      currency: metric.currency,
      count: metric.withdrawalCount,
      date: metric.date,
    };
  }

  toDailyClientDepositRes(
    metric: DailyClientMetricRecord,
  ): DailyClientMetricRes {
    return {
      customer_id: metric.userId,
      customer_name: metric.userName,
      amount: metric.depositAmount,
      count: metric.depositCount,
      currency: metric.currency,
      date: metric.date,
    };
  }
  toDailyClientBuyTradeRes(
    metric: DailyClientMetricRecord,
  ): DailyClientMetricRes {
    return {
      customer_id: metric.userId,
      customer_name: metric.userName,
      amount: metric.buyTradeAmount,
      count: metric.buyTradeCount,
      currency: metric.currency,
      date: metric.date,
    };
  }
  toDailyClientSellTradeRes(
    metric: DailyClientMetricRecord,
  ): DailyClientMetricRes {
    return {
      customer_id: metric.userId,
      customer_name: metric.userName,
      amount: metric.sellTradeAmount,
      count: metric.sellTradeCount,
      currency: metric.currency,
      date: metric.date,
    };
  }
  toDailyClientWithdrawalRes(
    metric: DailyClientMetricRecord,
  ): DailyClientMetricRes {
    return {
      customer_id: metric.userId,
      customer_name: metric.userName,
      amount: metric.withdrawalAmount,
      count: metric.withdrawalCount,
      currency: metric.currency,
      date: metric.date,
    };
  }
  toDailyClientNetDepositRes(
    metric: DailyClientMetricRecord,
  ): DailyClientMetricRes {
    return {
      customer_id: metric.userId,
      customer_name: metric.userName,
      amount: metric.netDepositAmount,
      currency: metric.currency,
      date: metric.date,
    };
  }

  toMonthlyAggregatedDepositRes(
    metric: MonthlyAggregatedMetricRecord,
  ): MonthlyAggregatedMetricRes {
    return {
      name: metric.rmName,
      rm_id: metric.rmId,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.depositAmount,
      currency: metric.currency,
      count: metric.depositCount,
      start_date: metric.startDate,
      end_date: metric.endDate,
      count_change_percentage: metric.percDepositCount,
      amount_change_percentage: metric.percDepositAmount,
    };
  }
  toMonthlyAggregatedWithdrawalRes(
    metric: MonthlyAggregatedMetricRecord,
  ): MonthlyAggregatedMetricRes {
    return {
      name: metric.rmName,
      rm_id: metric.rmId,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.withdrawalAmount,
      currency: metric.currency,
      count: metric.withdrawalCount,
      start_date: metric.startDate,
      end_date: metric.endDate,
      count_change_percentage: metric.percWithdrawalAmount,
      amount_change_percentage: metric.percWithdrawalCount,
    };
  }
  toMonthlyAggregatedBuyTradeRes(
    metric: MonthlyAggregatedMetricRecord,
  ): MonthlyAggregatedMetricRes {
    return {
      name: metric.rmName,
      rm_id: metric.rmId,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.buyTradeAmount,
      currency: metric.currency,
      count: metric.buyTradeCount,
      start_date: metric.startDate,
      end_date: metric.endDate,
      count_change_percentage: metric.percBuyTradeAmount,
      amount_change_percentage: metric.percBuyTradeCount,
    };
  }
  toMonthlyAggregatedSellTradeRes(
    metric: MonthlyAggregatedMetricRecord,
  ): MonthlyAggregatedMetricRes {
    return {
      name: metric.rmName,
      rm_id: metric.rmId,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.sellTradeAmount,
      currency: metric.currency,
      count: metric.sellTradeAmount,
      start_date: metric.startDate,
      end_date: metric.endDate,
      count_change_percentage: metric.percSellTradeAmount,
      amount_change_percentage: metric.percSellTradeCount,
    };
  }

  toMonthlyAggregatedNetDepositRes(
    metric: MonthlyAggregatedMetricRecord,
  ): MonthlyAggregatedMetricRes {
    return {
      name: metric.rmName,
      rm_id: metric.rmId,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      amount: metric.netDepositAmount,
      currency: metric.currency,
      start_date: metric.startDate,
      end_date: metric.endDate,
      amount_change_percentage: metric.percNetDepositAmount,
    };
  }

  toStatusHistoryRes(principal: StatusLogPrincipal): IStatusHistoryRes {
    return {
      id: principal.id,
      user_id: principal.record.userId,
      status: principal.record.status,
      status_created_at: principal.record.createdAt.toString(),
    };
  }

  toCallHistoryRes(principal: CallLogsPrincipal): ICallDateHistoryRes {
    return {
      id: principal.id,
      user_id: principal.record.userId,
      call_start_date: principal.record.callStartDate.toString(),
      call_end_date: principal.record.callEndDate
        ? principal.record.callEndDate.toString()
        : '',
      call_status: principal.record.callStatus,
      duration_in_minutes: principal.record.duration.minutes,
      created_at: new Date(principal.record.createdAt.epochMilliseconds),
    };
  }

  toRmAssignmentRes(rm: CustomerRmAssignmentRecord): CustomerRmAssignmentRes {
    return {
      id: rm.rmId,
      name: rm.rmName,
      assigned_at: rm.createdAt?.toString(),
    };
  }

  toClientInformationRes(
    rmId: string,
    customer: GtiCustomerPrincipal,
  ): ClientInformationRes {
    return {
      rm_id: rmId,
      customer_id: customer.id,
      customer_name: customer.record.name,
    };
  }
}
