import { Inject, Injectable } from '@nestjs/common';
import {
  Customer,
  CustomerAccountPerformance,
  CustomerEquity,
  CustomerFunding,
  CustomerProfileAndKyc,
  MAIN_CUSTOMER_REMARK,
  MAIN_CUSTOMER_STATUS,
} from '../../../domain/models/customer.model';
import {
  CustomerAccountPerformanceRes,
  CustomerEquityRes,
  CustomerFundingRes,
  CustomerProfileAndKycRes,
  CustomerRes,
  IndividualDepositHistoryRes,
  IndividualWithdrawalHistoryRes,
  LabelRes,
  StockInEquityRes,
} from './dto/customer.res';
import { PinoLogger } from 'nestjs-pino';
import { omit } from 'lodash';
import { CALL_STATUS } from 'src/call-logs/domain/models/call-logs.model';
import { RmApiV1Mapper } from 'src/users/adapters/api/v1/rm.mapper';

@Injectable()
export class CustomerApiV1Mapper {
  constructor(
    @Inject(PinoLogger) private readonly logger: PinoLogger,
    @Inject(RmApiV1Mapper) private readonly rmMapper: RmApiV1Mapper,
  ) {}

  toRes(domain: Customer): CustomerRes {
    const profile = omit(domain.gtiCustomerPrincipal.record, [
      'email',
      'alpacaUserId',
    ]);

    this.logger.info('Mapping customer to response');
    const customerResponse: CustomerRes = {
      id: domain.gtiCustomerPrincipal.id,
      profile: {
        ...profile,
      },
    };

    // KYC
    this.logger.info('Mapping kyc to response');
    const kycPrincipal = domain.kycPrincipal;
    if (kycPrincipal) {
      const kycRemainderInfo = omit(kycPrincipal.record, ['phoneNumber']);

      customerResponse.kyc = {
        id: kycPrincipal.id,
        ...kycRemainderInfo,
        fullName: kycPrincipal.record.fullName,
      };
    }

    this.logger.info('Mapping labels to response');
    let labelPrincipalRes: LabelRes[];
    if (domain.labelsPrincipal) {
      labelPrincipalRes = domain.labelsPrincipal.map(val => ({
        code: val.props.code,
      }));
      customerResponse.labels = labelPrincipalRes;
    }

    // // Alpaca Account Summary
    // this.logger.info('Mapping Account summary to response');
    // const accountSummaryPrincipal = domain.accountSummaryPrincipal;
    // if (accountSummaryPrincipal) {
    //   customerResponse.accountSummary = {
    //     id: accountSummaryPrincipal.id,
    //     ...accountSummaryPrincipal.record,
    //   };
    // }

    // Cash
    this.logger.info('Mapping cash to response');
    const cashUsd = domain.cashUsd;
    if (cashUsd) customerResponse.cashUsd = { ...cashUsd };
    const cashIdr = domain.cashIdr;
    if (cashIdr) customerResponse.cashIdr = { ...cashIdr };

    // Return
    this.logger.info('Mapping return to response');
    const returnUsd = domain.returnUsd;
    if (returnUsd) customerResponse.returnUsd = { ...returnUsd };
    const returnIdr = domain.returnIdr;
    if (returnIdr) customerResponse.returnIdr = { ...returnIdr };

    // Equity USD
    this.logger.info('Mapping equity to response');
    const equityUsd = domain.equityUsd;
    if (equityUsd) {
      const stockBreakdownResponse: StockInEquityRes[] =
        equityUsd.stocks.breakdown.map((stock: any) => {
          return {
            ticker: stock.ticker,
            name: stock.name,
            quantity: stock.quantity,
            costBasis: stock.costBasis,
            marketValue: stock.marketValue,
            averagePrice: stock.averagePrice,
            marketPrice: stock.marketPrice,
            unrealizedPL: stock.unrealizedPL,
            unrealizedDayPLPercent: stock.unrealizedDayPLPercent,
            percentageOfEquity: stock.percentageOfEquity,
          };
        });

      const stocksResponse = {
        totalValue: equityUsd.stocks.totalValue,
        currency: equityUsd.currency,
        percentageOfEquity: equityUsd.stocks.percentageOfEquity,
        breakdown: stockBreakdownResponse,
      };
      customerResponse.equityUsd = {
        totalValue: equityUsd.totalValue,
        currency: equityUsd.currency,
        cash: equityUsd.cash,
        stocks: stocksResponse,
      };
    }

    // Equity IDR
    this.logger.info('Mapping equity to response');
    const equityIdr = domain.equityIdr;
    if (equityIdr) {
      customerResponse.equityIdr = {
        totalValue: equityIdr.totalValue,
        currency: equityIdr.currency,
        cash: {
          cashBalance: equityIdr.cash.cashBalance,
          currency: equityIdr.cash.currency,
        },
        stocks: {
          totalValue: equityIdr.stocks.totalValue,
          currency: equityIdr.currency,
        },
      };
    }

    // Deposits
    this.logger.info('Mapping deposits USD to response');
    const depositsUsd = domain.depositsUsd;
    if (depositsUsd) {
      let latestDepositsHistoryResponse:
        | IndividualDepositHistoryRes[]
        | undefined = undefined;
      let numberOfLatestDepositsHistory = 0;
      if (depositsUsd.depositHistory) {
        latestDepositsHistoryResponse = depositsUsd.depositHistory.map(
          deposit => {
            return {
              depositId: deposit.id,
              date: deposit.record.confirmedAtDate,
              amount: Number(deposit.record.amount),
              currency: deposit.record.currency,
              friendlyStatus: deposit.record.friendlyStatus,
              summary: deposit.record.summary,
            };
          },
        );
        numberOfLatestDepositsHistory = latestDepositsHistoryResponse.length;
      }

      customerResponse.depositsUsd = {
        totalAmount: depositsUsd.totalAmount,
        currency: depositsUsd.currency,
        totalNumberOfDeposits: depositsUsd.totalNumberOfDeposits,
        numberOfLatestDepositsHistory: numberOfLatestDepositsHistory,
        latestDepositsHistory: latestDepositsHistoryResponse,
      };
    }

    this.logger.info('Mapping deposits IDR to response');
    const depositsIdr = domain.depositsIdr;
    if (depositsIdr) customerResponse.depositsIdr = { ...depositsIdr };

    // Withdrawals
    this.logger.info('Mapping withdrawals USD to response');
    const withdrawalsUsd = domain.withdrawalsUsd;
    if (withdrawalsUsd) {
      let latestWithdrawalsHistoryResponse:
        | IndividualWithdrawalHistoryRes[]
        | undefined = undefined;
      let numberOfLatestWithdrawalsHistory = 0;
      if (withdrawalsUsd.withdrawalHistory) {
        latestWithdrawalsHistoryResponse = withdrawalsUsd.withdrawalHistory.map(
          withdrawal => {
            return {
              withdrawalId: withdrawal.id,
              date: withdrawal.record.createdAtDate,
              amount: Number(withdrawal.record.amount),
              currency: withdrawal.record.currency,
              friendlyStatus: withdrawal.record.friendlyStatus,
              summary: withdrawal.record.summary,
            };
          },
        );
        numberOfLatestWithdrawalsHistory =
          latestWithdrawalsHistoryResponse.length;
      }

      customerResponse.withdrawalsUsd = {
        totalAmount: withdrawalsUsd.totalAmount,
        currency: withdrawalsUsd.currency,
        totalNumberOfWithdrawals: withdrawalsUsd.totalNumberOfWithdrawals,
        numberOfLatestWithdrawalsHistory: numberOfLatestWithdrawalsHistory,
        latestWithdrawalsHistory: latestWithdrawalsHistoryResponse,
      };
    }

    // if (withdrawalsUsd) customerResponse.withdrawalsUsd = { ...withdrawalsUsd };

    this.logger.info('Mapping withdrawals IDR to response');
    const withdrawalsIdr = domain.withdrawalsIdr;
    if (withdrawalsIdr) customerResponse.withdrawalsIdr = { ...withdrawalsIdr };

    // Account Performance
    this.logger.info('Mapping account performance to response');
    const accountPerformance = domain.accountPerformance;
    if (accountPerformance) {
      const performances = accountPerformance.performances.map(performance => {
        return {
          date: performance.date,
          value: performance.totalValue,
          currency: performance.currency,
        };
      });

      customerResponse.accountPerformance = {
        accountId: accountPerformance.accountId,
        startDate: accountPerformance.startDate,
        endDate: accountPerformance.endDate,
        performances: performances,
      };
    }

    // Customer Stage and Last Call
    if (domain.mainCustomerPrincipal) {
      this.logger.info('Mapping stage to response');
      customerResponse.stage = {
        status: domain.mainCustomerPrincipal.record
          .status as MAIN_CUSTOMER_STATUS,
        status_updated_at: domain.mainCustomerPrincipal.record.statusUpdatedAt
          ? domain.mainCustomerPrincipal.record.statusUpdatedAt.toString()
          : null,
        last_call_start_date: domain.mainCustomerPrincipal.record
          .lastCallStartDate
          ? domain.mainCustomerPrincipal.record.lastCallStartDate.toString()
          : null,
        last_call_end_date: domain.mainCustomerPrincipal.record.lastCallEndDate
          ? domain.mainCustomerPrincipal.record.lastCallEndDate.toString()
          : null,
        last_call_status: domain.mainCustomerPrincipal.record
          .lastCallStatus as CALL_STATUS,
        remarks: domain.mainCustomerPrincipal.record
          .remarks as MAIN_CUSTOMER_REMARK[],
      };
    }

    return customerResponse;
  }

  toMainCustomerRes(domain: Customer): CustomerRes {
    const profile = omit(domain.gtiCustomerPrincipal.record, [
      'email',
      'alpacaUserId',
      'firstName',
      'lastName',
      'active',
    ]);

    this.logger.info('Mapping customer to response');
    const customerResponse: CustomerRes = {
      id: domain.gtiCustomerPrincipal.id,
      profile: {
        ...profile,
      },
      equityUsd: null,
      equityIdr: null,
    };

    // KYC
    this.logger.info('Mapping kyc to response');
    const kycPrincipal = domain.kycPrincipal;

    if (kycPrincipal) {
      customerResponse.kyc = {
        id: kycPrincipal.id,
        fullName: kycPrincipal.record.fullName,
        firstName: kycPrincipal.record.firstName,
        lastName: kycPrincipal.record.lastName,
      };
    }

    this.logger.info('Mapping labels to response');
    let labelPrincipalRes: LabelRes[];
    if (domain.labelsPrincipal) {
      labelPrincipalRes = domain.labelsPrincipal.map(val => ({
        code: val.props.code,
      }));
      customerResponse.labels = labelPrincipalRes;
    }

    // Equity USD
    this.logger.info('Mapping equity to response');
    const equityUsd = domain.equityUsd;
    if (equityUsd) {
      customerResponse.equityUsd = {
        totalValue: equityUsd.totalValue,
        currency: equityUsd.currency,
      };
    }

    // Equity IDR
    this.logger.info('Mapping equity to response');
    const equityIdr = domain.equityIdr;
    if (equityIdr) {
      customerResponse.equityIdr = {
        totalValue: equityIdr.totalValue,
        currency: equityIdr.currency,
      };
    }

    // Customer Stage and Last Call
    if (domain.mainCustomerPrincipal) {
      this.logger.info('Mapping stage to response');
      customerResponse.stage = {
        status: domain.mainCustomerPrincipal.record
          .status as MAIN_CUSTOMER_STATUS,
        status_updated_at: domain.mainCustomerPrincipal.record.statusUpdatedAt
          ? domain.mainCustomerPrincipal.record.statusUpdatedAt.toString()
          : null,
        last_call_start_date: domain.mainCustomerPrincipal.record
          .lastCallStartDate
          ? domain.mainCustomerPrincipal.record.lastCallStartDate.toString()
          : null,
        last_call_end_date: domain.mainCustomerPrincipal.record.lastCallEndDate
          ? domain.mainCustomerPrincipal.record.lastCallEndDate.toString()
          : null,
        last_call_status: domain.mainCustomerPrincipal.record
          .lastCallStatus as CALL_STATUS,
        remarks: domain.mainCustomerPrincipal.record
          .remarks as MAIN_CUSTOMER_REMARK[],
      };
    }
    if (domain.rms)
      customerResponse.rms = domain.rms.map(val =>
        this.rmMapper.toRmAssignmentRes(val),
      );

    return customerResponse;
  }

  toCustomerFundingRes(
    domain: CustomerFunding,
    customerId: number,
  ): CustomerFundingRes {
    this.logger.info('Mapping customer funding to response');
    const customerFundingResponse: CustomerFundingRes = {
      id: customerId,
    };

    // Deposits
    this.logger.info('Mapping deposits USD to response');
    const depositsUsd = domain.depositsUsd;
    if (depositsUsd) {
      let latestDepositsHistoryResponse:
        | IndividualDepositHistoryRes[]
        | undefined = undefined;
      let numberOfLatestDepositsHistory = 0;
      if (depositsUsd.depositHistory) {
        latestDepositsHistoryResponse = depositsUsd.depositHistory.map(
          deposit => {
            return {
              depositId: deposit.id,
              date: deposit.record.confirmedAtDate,
              amount: Number(deposit.record.amount),
              currency: deposit.record.currency,
              friendlyStatus: deposit.record.friendlyStatus,
              summary: deposit.record.summary,
            };
          },
        );
        numberOfLatestDepositsHistory = latestDepositsHistoryResponse.length;
      }

      customerFundingResponse.depositsUsd = {
        totalAmount: depositsUsd.totalAmount,
        currency: depositsUsd.currency,
        totalNumberOfDeposits: depositsUsd.totalNumberOfDeposits,
        numberOfLatestDepositsHistory: numberOfLatestDepositsHistory,
        latestDepositsHistory: latestDepositsHistoryResponse,
      };
    }

    this.logger.info('Mapping deposits IDR to response');
    const depositsIdr = domain.depositsIdr;
    if (depositsIdr) customerFundingResponse.depositsIdr = { ...depositsIdr };

    // Withdrawals
    this.logger.info('Mapping withdrawals USD to response');
    const withdrawalsUsd = domain.withdrawalsUsd;
    if (withdrawalsUsd) {
      let latestWithdrawalsHistoryResponse:
        | IndividualWithdrawalHistoryRes[]
        | undefined = undefined;
      let numberOfLatestWithdrawalsHistory = 0;
      if (withdrawalsUsd.withdrawalHistory) {
        latestWithdrawalsHistoryResponse = withdrawalsUsd.withdrawalHistory.map(
          withdrawal => {
            return {
              withdrawalId: withdrawal.id,
              date: withdrawal.record.createdAtDate,
              amount: Number(withdrawal.record.amount),
              currency: withdrawal.record.currency,
              friendlyStatus: withdrawal.record.friendlyStatus,
              summary: withdrawal.record.summary,
            };
          },
        );
        numberOfLatestWithdrawalsHistory =
          latestWithdrawalsHistoryResponse.length;
      }

      customerFundingResponse.withdrawalsUsd = {
        totalAmount: withdrawalsUsd.totalAmount,
        currency: withdrawalsUsd.currency,
        totalNumberOfWithdrawals: withdrawalsUsd.totalNumberOfWithdrawals,
        numberOfLatestWithdrawalsHistory: numberOfLatestWithdrawalsHistory,
        latestWithdrawalsHistory: latestWithdrawalsHistoryResponse,
      };
    }

    this.logger.info('Mapping withdrawals IDR to response');
    const withdrawalsIdr = domain.withdrawalsIdr;
    if (withdrawalsIdr)
      customerFundingResponse.withdrawalsIdr = { ...withdrawalsIdr };

    return customerFundingResponse;
  }

  toCustomerProfileAndKycRes(
    domain: CustomerProfileAndKyc,
  ): CustomerProfileAndKycRes {
    const profile = omit(domain.gtiCustomerPrincipal.record, [
      'email',
      'alpacaUserId',
    ]);

    this.logger.info('Mapping customer profile and kyc to response');
    const customerProfileAndKycResponse: CustomerProfileAndKycRes = {
      id: domain.gtiCustomerPrincipal.id,
      profile: {
        ...profile,
      },
    };

    // KYC
    this.logger.info('Mapping kyc to response');
    const kycPrincipal = domain.kycPrincipal;
    if (kycPrincipal) {
      const kycRemainderInfo = omit(kycPrincipal.record, ['phoneNumber']);

      customerProfileAndKycResponse.kyc = {
        id: kycPrincipal.id,
        ...kycRemainderInfo,
        fullName: kycPrincipal.record.fullName,
      };
    }

    //labels
    this.logger.info('Mapping labels to response');
    let labelPrincipalRes: LabelRes[];
    if (domain.labelsPrincipal) {
      labelPrincipalRes = domain.labelsPrincipal.map(val => ({
        code: val.props.code,
      }));
      customerProfileAndKycResponse.labels = labelPrincipalRes;
    }

    // Customer Stage and Last Call
    if (domain.mainCustomerPrincipal) {
      this.logger.info('Mapping stage to response');
      customerProfileAndKycResponse.stage = {
        status: domain.mainCustomerPrincipal.record
          .status as MAIN_CUSTOMER_STATUS,
        status_updated_at: domain.mainCustomerPrincipal.record.statusUpdatedAt
          ? domain.mainCustomerPrincipal.record.statusUpdatedAt.toString()
          : null,
        last_call_start_date: domain.mainCustomerPrincipal.record
          .lastCallStartDate
          ? domain.mainCustomerPrincipal.record.lastCallStartDate.toString()
          : null,
        last_call_end_date: domain.mainCustomerPrincipal.record.lastCallEndDate
          ? domain.mainCustomerPrincipal.record.lastCallEndDate.toString()
          : null,
        last_call_status: domain.mainCustomerPrincipal.record
          .lastCallStatus as CALL_STATUS,
        remarks: domain.mainCustomerPrincipal.record
          .remarks as MAIN_CUSTOMER_REMARK[],
      };
    }

    return customerProfileAndKycResponse;
  }

  toCustomerAccountPerformanceRes(
    domain: CustomerAccountPerformance,
    customerID: number,
  ): CustomerAccountPerformanceRes {
    this.logger.info('Mapping customer account performance to response');
    const customerAccountPerformanceResponse: CustomerAccountPerformanceRes = {
      id: customerID,
    };
    // Account Performance
    this.logger.info('Mapping account performance to response');
    const accountPerformance = domain.accountPerformance;
    if (accountPerformance) {
      const performances = accountPerformance.performances.map(performance => {
        return {
          date: performance.date,
          value: performance.totalValue,
          currency: performance.currency,
        };
      });

      customerAccountPerformanceResponse.accountPerformance = {
        accountId: accountPerformance.accountId,
        startDate: accountPerformance.startDate,
        endDate: accountPerformance.endDate,
        performances: performances,
      };
    }

    return customerAccountPerformanceResponse;
  }

  toCustomerEquityRes(
    domain: CustomerEquity,
    customerId: number,
  ): CustomerEquityRes {
    this.logger.info('Mapping customer equity to response');
    const customerEquityResponse: CustomerEquityRes = {
      id: customerId,
    };

    // Cash
    this.logger.info('Mapping cash to response');
    const cashUsd = domain.cashUsd;
    if (cashUsd) customerEquityResponse.cashUsd = { ...cashUsd };
    const cashIdr = domain.cashIdr;
    if (cashIdr) customerEquityResponse.cashIdr = { ...cashIdr };

    // Return
    this.logger.info('Mapping return to response');
    const returnUsd = domain.returnUsd;
    if (returnUsd) customerEquityResponse.returnUsd = { ...returnUsd };
    const returnIdr = domain.returnIdr;
    if (returnIdr) customerEquityResponse.returnIdr = { ...returnIdr };

    // Equity USD
    this.logger.info('Mapping equity to response');
    const equityUsd = domain.equityUsd;
    if (equityUsd) {
      const stockBreakdownResponse: StockInEquityRes[] =
        equityUsd.stocks.breakdown.map((stock: any) => {
          return {
            ticker: stock.ticker,
            name: stock.name,
            quantity: stock.quantity,
            costBasis: stock.costBasis,
            marketValue: stock.marketValue,
            averagePrice: stock.averagePrice,
            marketPrice: stock.marketPrice,
            unrealizedPL: stock.unrealizedPL,
            unrealizedDayPLPercent: stock.unrealizedDayPLPercent,
            percentageOfEquity: stock.percentageOfEquity,
          };
        });

      const stocksResponse = {
        totalValue: equityUsd.stocks.totalValue,
        currency: equityUsd.currency,
        percentageOfEquity: equityUsd.stocks.percentageOfEquity,
        breakdown: stockBreakdownResponse,
      };
      customerEquityResponse.equityUsd = {
        totalValue: equityUsd.totalValue,
        currency: equityUsd.currency,
        cash: equityUsd.cash,
        stocks: stocksResponse,
      };
    }

    // Equity IDR
    this.logger.info('Mapping equity to response');
    const equityIdr = domain.equityIdr;
    if (equityIdr) {
      customerEquityResponse.equityIdr = {
        totalValue: equityIdr.totalValue,
        currency: equityIdr.currency,
        cash: {
          cashBalance: equityIdr.cash.cashBalance,
          currency: equityIdr.cash.currency,
        },
        stocks: {
          totalValue: equityIdr.stocks.totalValue,
          currency: equityIdr.currency,
        },
      };
    }

    return customerEquityResponse;
  }
}
