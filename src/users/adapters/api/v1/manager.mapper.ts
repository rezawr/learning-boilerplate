import { Inject, Injectable } from '@nestjs/common';
import {
  UsersOutputMetricByManagerRes,
  IUserGenericAmountAndCountOutputMetricRes,
  IUserGenericAmountOutputMetricRes,
  IUserGenericCountOutputMetricRes,
  MonthlyAggregatedMetricRes,
  RmsCustomerHistoryRes,
  RmsNoteRes,
} from './dto/manager.res';
import {
  DailyOutputMetricRecordWithAggregatedProperties,
  GenericAmountAndCountOutputMetricRecord,
  GenericAmountOutputMetricRecord,
  GenericCountOutputMetricRecord,
  GenericOutputMetricPrincipal,
  MonthlyAggregatedMetricRecord,
} from 'src/performances/domain/models/output-metric-performance.model';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';
import { CustomerRmAssignmentDataReq } from './dto/manager.req';
import { CustomerRmAssignmentHistoryRecord } from 'src/users/domain/models/customer-user-history.model';
import { Note } from 'src/notes/domain/models/note.model';
import { DailyAggregatedPropertiesMetricRes } from './dto/rm.res';
import { GtiCustomerPrincipal } from 'src/customers/domain/models/customer.model';
import { ClientInformationRes } from './dto/user.res';
import { RmApiV1Mapper } from './rm.mapper';

@Injectable()
export class ManagerApiV1Mapper {
  constructor(
    @Inject(RmApiV1Mapper)
    private readonly rmApiMapper: RmApiV1Mapper,
  ) {}

  toUserOutputMetricRes(
    principals: GenericOutputMetricPrincipal[],
  ): UsersOutputMetricByManagerRes {
    const deposits: IUserGenericAmountAndCountOutputMetricRes[] = [];
    const withdrawals: IUserGenericAmountAndCountOutputMetricRes[] = [];
    const buyTrades: IUserGenericAmountAndCountOutputMetricRes[] = [];
    const sellTrades: IUserGenericAmountAndCountOutputMetricRes[] = [];
    const revenues: IUserGenericAmountOutputMetricRes[] = [];
    const customerSessions: IUserGenericCountOutputMetricRes[] = [];
    const churns: IUserGenericCountOutputMetricRes[] = [];
    const portfolios: IUserGenericAmountOutputMetricRes[] = [];
    const netDeposits: IUserGenericAmountOutputMetricRes[] = [];

    for (const principal of principals) {
      const name = principal.userName;
      const depositMetricRes = this.toUserGenericAmountAndCountOutputMetricRes(
        name,
        principal.record.deposit,
      );
      const withdrawalMetricRes =
        this.toUserGenericAmountAndCountOutputMetricRes(
          name,
          principal.record.withdrawal,
        );
      const netDepositMetricRes = this.toGenericAmountOutputMetricRes(
        name,
        principal.record.netDeposit,
      );
      const buyTradeMetricRes = this.toUserGenericAmountAndCountOutputMetricRes(
        name,
        principal.record.buyTrade,
      );
      const sellTradeMetricRes =
        this.toUserGenericAmountAndCountOutputMetricRes(
          name,
          principal.record.sellTrade,
        );
      const revenueMetricRes = this.toGenericAmountOutputMetricRes(
        name,
        principal.record.revenue,
      );
      const customerSessionMetricRes = this.toGenericCountOutputMetricRes(
        name,
        principal.record.customerSession,
      );

      deposits.push(depositMetricRes);
      withdrawals.push(withdrawalMetricRes);
      netDeposits.push(netDepositMetricRes);
      buyTrades.push(buyTradeMetricRes);
      sellTrades.push(sellTradeMetricRes);
      revenues.push(revenueMetricRes);
      customerSessions.push(customerSessionMetricRes);

      if (principal.record.churn) {
        const churnMetricRes = this.toGenericCountOutputMetricRes(
          name,
          principal.record.churn,
        );
        churns.push(churnMetricRes);
      }
      if (principal.record.portfolio) {
        const portfolioMetricRes = this.toGenericAmountOutputMetricRes(
          name,
          principal.record.portfolio,
        );
        portfolios.push(portfolioMetricRes);
      }
    }

    return new UsersOutputMetricByManagerRes(
      deposits,
      withdrawals,
      netDeposits,
      buyTrades,
      sellTrades,
      revenues,
      customerSessions,
      churns,
      portfolios,
    );
  }

  toUserGenericAmountAndCountOutputMetricRes(
    name: string,
    metric: GenericAmountAndCountOutputMetricRecord,
  ): IUserGenericAmountAndCountOutputMetricRes {
    return {
      name: name,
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
      target_count: metric.targetCount,
      target_amount: metric.targetAmount,
    };
  }

  toGenericAmountOutputMetricRes(
    name: string,
    metric: GenericAmountOutputMetricRecord,
  ): IUserGenericAmountOutputMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      current_amount: metric.currentAmount,
      previous_amount: metric.previousAmount,
      amount_change_percentage: metric.amountChangePercentage,
      currency: metric.currency,
      start_date: metric.startDate,
      end_date: metric.endDate,
      target_amount: metric.targetAmount,
    };
  }

  toGenericCountOutputMetricRes(
    name: string,
    metric: GenericCountOutputMetricRecord,
  ): IUserGenericCountOutputMetricRes {
    return {
      name: name,
      period: metric.period,
      number_of_customers: metric.numberOfCustomer,
      current_count: metric.currentCount,
      previous_count: metric.previousCount,
      count_change_percentage: metric.countChangePercentage,
      start_date: metric.startDate,
      end_date: metric.endDate,
      target_count: metric.targetCount,
    };
  }

  toCustomerRmAssignmentRecord(
    data: CustomerRmAssignmentDataReq,
  ): CustomerRmAssignmentRecord {
    return new CustomerRmAssignmentRecord(
      data.rm_id,
      Number(data.client_id),
      data.rm_name,
    );
  }

  toRmsNotesRes(data: Note): RmsNoteRes {
    return {
      id: data.principal.id,
      topic: data.principal.record.topic,
      content: data.principal.record.content,
      categories: data.principal.record.categories,
      created_at: data.principal.record.createdAt.toString(),
      created_by: data.principal.record.createdBy,
      updated_at: data.principal.record.updatedAt.toString(),
      updated_by: data.principal.record.updatedBy,
      customer_id: data.principal.record.customerId,
      customer_name: data.principal.record.customerName,
      rm_id: data.user.id,
      rm_name: data.user.record.name,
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

  toRmsCustomerHistoryRes(
    data: CustomerRmAssignmentHistoryRecord,
  ): RmsCustomerHistoryRes {
    return {
      rm_id: data.rmId,
      rm_name: data.rmName ?? '',
      customer_id: data.customerId,
      assigned_at: data.isAssignedAt
        ? data.assignmentModifiedAt.toString()
        : undefined,
      unassigned_at: !data.isAssignedAt
        ? data.assignmentModifiedAt.toString()
        : undefined,
    };
  }

  toAggregatedDailyDepositRes(
    name: string,
    metric: DailyOutputMetricRecordWithAggregatedProperties,
    fromDate?: Date,
    toDate?: Date,
  ): DailyAggregatedPropertiesMetricRes {
    return {
      name: name,
      total_amount: metric.aggregatedDepositAmount,
      currency: metric.currency,
      from_date: fromDate,
      to_date: toDate,
      total_count: metric.aggregatedDepositCount,
    };
  }

  toClientInformationRes(
    id: string,
    customer: GtiCustomerPrincipal,
  ): ClientInformationRes {
    return this.rmApiMapper.toClientInformationRes(id, customer);
  }
}
