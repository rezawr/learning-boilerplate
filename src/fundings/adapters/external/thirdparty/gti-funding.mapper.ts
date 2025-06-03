import { Injectable } from '@nestjs/common';
import { CURRENCY } from 'src/common/currency';
import {
  DepositHistoryPrincipal,
  DepositHistoryRecord,
} from 'src/fundings/domain/models/deposit.model';
import {
  FundingHistoryRecord,
  FundingHistoryPrincipal,
} from 'src/fundings/domain/models/funding.model';
import {
  WithdrawalHistoryPrincipal,
  WithdrawalHistoryRecord,
} from 'src/fundings/domain/models/withdrawal.model';
import {
  GtiDepositHistoryRes,
  GtiFundingsHistoryRes,
  GtiWithdrawalHistoryRes,
} from './gti-funding.res';

@Injectable()
class FundingHistoryDataMapper {
  toRecord(
    data: GtiFundingsHistoryRes,
    currency: CURRENCY,
  ): FundingHistoryRecord {
    let depositHistoryPrincipals: DepositHistoryPrincipal[];
    let withdrawalHistoryPrincipals: WithdrawalHistoryPrincipal[];

    // Data has been sorted by date in ascending from the API
    if (currency == CURRENCY.USD) {
      depositHistoryPrincipals = data.deposits.map(deposit => {
        return this.usdDepositHistoryResponseToPrincipal(deposit);
      });
      withdrawalHistoryPrincipals = data.withdrawals.map(withdrawal => {
        return this.usdWithdrawalHistoryResponseToPrincipal(withdrawal);
      });
    } else if (currency == CURRENCY.IDR) {
      depositHistoryPrincipals = data.deposits.map(deposit => {
        return this.idrDepositHistoryResponseToPrincipal(deposit);
      });
      withdrawalHistoryPrincipals = data.withdrawals.map(withdrawal => {
        return this.idrWithdrawalHistoryResponseToPrincipal(withdrawal);
      });
    } else {
      throw new Error(`Currency ${currency} is not supported`);
    }

    const fundingHistoryRecord = new FundingHistoryRecord(
      depositHistoryPrincipals,
      withdrawalHistoryPrincipals,
      data.totalDeposit,
      data.totalWithdrawal,
      currency,
    );

    return fundingHistoryRecord;
  }

  toPrincipal(
    userId: number,
    data: GtiFundingsHistoryRes,
    currency: CURRENCY,
  ): FundingHistoryPrincipal {
    const record = this.toRecord(data, currency);
    return new FundingHistoryPrincipal(userId, record);
  }

  private usdDepositHistoryResponseToPrincipal(
    response: GtiDepositHistoryRes,
  ): DepositHistoryPrincipal {
    const record = new DepositHistoryRecord(
      response.date,
      response.amount,
      CURRENCY.USD,
      response.status,
      response.friendlyStatus,
      response.summary,
      // response.iconURL,
    );
    return new DepositHistoryPrincipal(response.depositId, record);
  }

  private usdWithdrawalHistoryResponseToPrincipal(
    response: GtiWithdrawalHistoryRes,
  ): WithdrawalHistoryPrincipal {
    const record = new WithdrawalHistoryRecord(
      response.date,
      response.amount,
      CURRENCY.USD,
      response.friendlyStatus,
      response.summary,
      // response.iconURL,
    );
    return new WithdrawalHistoryPrincipal(response.withdrawalRequestId, record);
  }

  private idrDepositHistoryResponseToPrincipal(
    response: GtiDepositHistoryRes,
  ): DepositHistoryPrincipal {
    const deposit = response.deposit;
    const record = new DepositHistoryRecord(
      response.date,
      deposit.source_amount,
      CURRENCY.IDR,
      deposit.status,
      response.friendlyStatus,
      response.summary,
    );
    return new DepositHistoryPrincipal(response.depositId, record);
  }

  private idrWithdrawalHistoryResponseToPrincipal(
    response: GtiWithdrawalHistoryRes,
  ): WithdrawalHistoryPrincipal {
    const withdrawal = response.userWithdrawalRequest;
    const record = new WithdrawalHistoryRecord(
      response.date,
      +withdrawal.target_amount,
      CURRENCY.IDR,
      response.friendlyStatus,
      response.summary,
    );
    return new WithdrawalHistoryPrincipal(response.withdrawalRequestId, record);
  }
}

export { FundingHistoryDataMapper };
