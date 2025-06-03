import { Injectable } from '@nestjs/common';
import {
  AccountSummaryRecord,
  AccountSummaryPrincipal,
  AccountSummary,
} from 'src/broker-accounts/domain/models/account-summary.model';
import { AlpacaAccountSummaryRes } from './alpaca.res';

@Injectable()
class AlpacaDataMapper {
  toRecord(data: AlpacaAccountSummaryRes): AccountSummaryRecord {
    return new AccountSummaryRecord(
      data.account_number,
      data.status,
      data.currency,
      data.cash,
      data.regt_buying_power,
      data.cash_withdrawable,
      data.buying_power,
      data.cash_transferable,
      data.equity,
      data.multiplier,
      data.portfolio_value,
      data.daytrade_count,
      data.daytrading_buying_power,
      data.non_marginable_buying_power,
      data.trading_blocked,
      data.transfers_blocked,
      data.account_blocked,
      data.trade_suspended_by_user,
      data.shorting_enabled,
      data.pattern_day_trader,
    );
  }

  toPrincipal(data: AlpacaAccountSummaryRes): AccountSummaryPrincipal {
    const record = this.toRecord(data);
    return new AccountSummaryPrincipal(data.id, record);
  }

  toDomain(data: AlpacaAccountSummaryRes): AccountSummary {
    const principal = this.toPrincipal(data);
    return new AccountSummary(principal);
  }
}

export { AlpacaDataMapper };
