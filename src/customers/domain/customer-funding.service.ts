import { Inject, Injectable } from '@nestjs/common';
import { CustomerFunding } from 'src/customers/domain/models/customer.model';
import {
  IPortfolioService,
  PortfolioService,
} from 'src/portfolios/domain/portfolio.service';
import { PinoLogger } from 'nestjs-pino';
import {
  DEPOSIT_STATUS,
  Deposit,
} from 'src/fundings/domain/models/deposit.model';
import { CURRENCY } from 'src/common/currency';
import {
  WITHDRAWAL_FRIENDLY_STATUS,
  Withdrawal,
} from 'src/fundings/domain/models/withdrawal.model';
import {
  FundingService,
  IFundingsService,
} from 'src/fundings/domain/funding.service';

interface ICustomerFunding {
  getCustomerFunding(
    customerId: number,
    numberOfLatestDepositsHistory?: number,
    numberOfLatestWithdrawalsHistory?: number,
  ): Promise<CustomerFunding | null>;
}

@Injectable()
class CustomerFundingService implements ICustomerFunding {
  constructor(
    @Inject(PortfolioService)
    private readonly portfolioService: IPortfolioService,
    @Inject(PinoLogger)
    private readonly logger: PinoLogger,
    @Inject(FundingService)
    private readonly fundingService: IFundingsService,
  ) {}

  async getCustomerFunding(
    customerId: number,
    numberOfLatestDepositsHistory: number = 0, // 0 means all
    numberOfLatestWithdrawalsHistory: number = 0, // 0 means all
  ): Promise<CustomerFunding | null> {
    // Deposits
    this.logger.info(`Retrieving Funding History for user_id ${customerId}`);
    const fundingHistory = await this.fundingService.getFundingsHistory(
      customerId,
    );
    const usdFundingHistoryPrincipal = fundingHistory.usdPrincipal;
    const idrFundingHistoryPrincipal = fundingHistory.idrPrincipal;

    this.logger.info(`Getting deposits for user_id ${customerId}`);
    const allDepositUsdHistory = usdFundingHistoryPrincipal.record.deposits;
    const totalNumberOfDeposits = allDepositUsdHistory.length;
    const totalDepositUsd = allDepositUsdHistory.reduce((acc, curr) => {
      if (curr.record.status === DEPOSIT_STATUS.SUCCESS) {
        return acc + Number(curr.record.amount);
      }
      return acc;
    }, 0);

    allDepositUsdHistory.sort((a, b) => {
      return (
        new Date(b.record.confirmedAtDate).getTime() -
        new Date(a.record.confirmedAtDate).getTime()
      );
    });
    const depositHistory = allDepositUsdHistory.slice(
      -numberOfLatestDepositsHistory,
    );

    const depositsUsd = new Deposit(
      CURRENCY.USD,
      totalDepositUsd,
      totalNumberOfDeposits,
      depositHistory,
    );

    const allDepositIdrHistory = idrFundingHistoryPrincipal.record.deposits;
    const totalDepositIdr = allDepositIdrHistory.reduce((acc, curr) => {
      if (curr.record.status === DEPOSIT_STATUS.SUCCESS) {
        return acc + Number(curr.record.amount);
      }
      return acc;
    }, 0);

    const depositsIdr = new Deposit(
      CURRENCY.IDR,
      totalDepositIdr,
      totalNumberOfDeposits,
    );

    // Withdrawals
    this.logger.info(`Getting withdrawals for user_id ${customerId}`);
    const allWithdrawalUsdHistory =
      usdFundingHistoryPrincipal.record.withdrawals;
    const totalNumberOfWithdrawals = allWithdrawalUsdHistory.length;
    const totalWithdrawalUsd = allWithdrawalUsdHistory.reduce((acc, curr) => {
      if (curr.record.friendlyStatus === WITHDRAWAL_FRIENDLY_STATUS.SUCCESS) {
        return acc + Number(curr.record.amount);
      }
      return acc;
    }, 0);

    allWithdrawalUsdHistory.sort((a, b) => {
      return (
        new Date(b.record.createdAtDate).getTime() -
        new Date(a.record.createdAtDate).getTime()
      );
    });
    const withdrawalHistory = allWithdrawalUsdHistory.slice(
      -numberOfLatestWithdrawalsHistory,
    );

    const withdrawalsUsd = new Withdrawal(
      CURRENCY.USD,
      totalWithdrawalUsd,
      totalNumberOfWithdrawals,
      withdrawalHistory,
    );

    const allWithdrawalIdrHistory =
      idrFundingHistoryPrincipal.record.withdrawals;
    const totalWithdrawalIdr = allWithdrawalIdrHistory.reduce((acc, curr) => {
      if (curr.record.friendlyStatus === WITHDRAWAL_FRIENDLY_STATUS.SUCCESS) {
        return acc + Number(curr.record.amount);
      }
      return acc;
    }, 0);

    const withdrawalsIdr = new Withdrawal(
      CURRENCY.IDR,
      totalWithdrawalIdr,
      totalNumberOfWithdrawals,
    );

    this.logger.info(
      `Creating Customer Funding Domain instance for user_id ${customerId}`,
    );
    const customerFunding = new CustomerFunding({
      depositsUsd,
      depositsIdr,
      withdrawalsUsd,
      withdrawalsIdr,
    });

    return customerFunding;
  }
}

export { CustomerFundingService, ICustomerFunding };
