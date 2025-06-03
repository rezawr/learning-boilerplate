import { Injectable } from '@nestjs/common';
import { CURRENCY } from 'src/common/currency';
import {
  AccountPerformancePrincipal,
  AccountPerformanceRecord,
} from 'src/portfolios/domain/models/account-performance.model';
import { CashRecord } from 'src/portfolios/domain/models/cash.model';
import {
  Equity,
  StockInEquityRecord,
  CashInEquityRecord,
} from 'src/portfolios/domain/models/equity.model';
import {
  Order,
  OrderPrincipal,
  OrderRecord,
} from 'src/portfolios/domain/models/order.model';
import {
  PortfolioRecord,
  PortfolioPrincipal,
  Portfolio,
  Return,
} from 'src/portfolios/domain/models/portfolio.model';
import {
  GtiAccountPerformanceRes,
  GtiAccountSummaryRes,
} from './gti-portfolio.res';

@Injectable()
class AccountPerformanceDataMapper {
  toPrincipal(data: GtiAccountPerformanceRes): AccountPerformancePrincipal {
    const accountId = data.accountId;
    const startDate = data.startDate;
    const endDate = data.endDate;
    const performances = data.performance.map(performance => {
      return new AccountPerformanceRecord(
        performance.date,
        +performance.equity,
        +performance.cash,
        CURRENCY.USD,
      );
    });

    return new AccountPerformancePrincipal(
      accountId,
      startDate,
      endDate,
      performances,
    );
  }
}

@Injectable()
class PortfolioDataMapper {
  toRecord(data: GtiAccountSummaryRes): PortfolioRecord {
    const cashUsd = this.toCashRecord(data.accountSummary.cash, CURRENCY.USD);
    const cashIdr = this.toCashRecord(
      data.accountSummary.cashIdr,
      CURRENCY.IDR,
    );
    const equityUsd = this.toEquity(
      data.accountSummary.equity,
      data.accountSummary.cash.cashBalance,
      CURRENCY.USD,
    );
    const equityIdr = this.toEquity(
      data.accountSummary.equityIdr,
      data.accountSummary.cashIdr.cashBalance,
      CURRENCY.IDR,
    );
    const pendingOrders = this.toOrderArray(data.accountSummary.orders);
    const totalDepositUsd = +data.accountSummary.deposit;
    const totalDepositIdr = +parseFloat(data.accountSummary.depositIdr);
    const totalWithdrawalUsd = data.accountSummary.withdrawal;
    const totalWithdrawalIdr = data.accountSummary.withdrawalIdr;
    const returnUsd = this.toReturn(
      data.accountSummary.totalReturns,
      CURRENCY.USD,
    );
    const returnIdr = this.toReturn(
      data.accountSummary.totalReturnsIdr,
      CURRENCY.IDR,
    );

    return new PortfolioRecord(
      data.accountSummary.tradingType,
      data.accountSummary.accountNo,
      cashUsd,
      cashIdr,
      equityUsd,
      equityIdr,
      pendingOrders,
      totalDepositUsd,
      totalDepositIdr,
      totalWithdrawalUsd,
      totalWithdrawalIdr,
      returnUsd,
      returnIdr,
    );
  }

  toPrincipal(data: GtiAccountSummaryRes): PortfolioPrincipal {
    const record = this.toRecord(data);
    return new PortfolioPrincipal(data.accountSummary.accountID, record);
  }

  toDomain(data: GtiAccountSummaryRes): Portfolio {
    const principal = this.toPrincipal(data);
    return new Portfolio(principal);
  }

  private toCashRecord(cashData: any, currency: CURRENCY): CashRecord {
    return new CashRecord(
      cashData.cashAvailableForTrade,
      cashData.cashAvailableForWithdrawalBeforeFees,
      cashData.cashBalance,
      currency,
    );
  }

  private toEquity(
    equityData: any,
    cashBalance: number,
    currency: CURRENCY,
  ): Equity {
    const totalStocksValue = equityData.equityValue;
    const stocks: StockInEquityRecord[] = equityData.equityPositions.map(
      (position: any) => {
        return new StockInEquityRecord(
          position.symbol,
          position.name,
          +position.openQty,
          +position.costBasis,
          +position.marketValue,
          position.side,
          +position.priorClose,
          +position.availableForTradingQty,
          +position.avgPrice,
          +position.mktPrice,
          +position.unrealizedPL,
          +position.unrealizedDayPL,
          +position.percentageOfEquity,
        );
      },
    );

    const totalStocksPercentageInEquity: number = stocks.reduce(
      (accumulator, stock) => accumulator + stock.percentageOfEquity,
      0,
    );

    const cashPercentangeInEquity = 100 - totalStocksPercentageInEquity;
    const cash = new CashInEquityRecord(
      +cashBalance,
      currency,
      +cashPercentangeInEquity,
    );

    const totalEquityValue = totalStocksValue + cashBalance;

    return new Equity(
      totalEquityValue,
      currency,
      cash,
      +totalStocksValue,
      stocks,
    );
  }

  private toReturn(returnData: any, currency: CURRENCY): Return {
    return new Return(
      +returnData.dollarValue,
      currency,
      +returnData.percentageValue,
    );
  }

  private toOrderArray(orders: any[]): Order[] {
    return orders.map(orderData => {
      const record = this.toOrderRecord(orderData);
      const principal = new OrderPrincipal(
        orderData.orderId,
        orderData.clientOrderId,
        record,
      );
      return new Order(principal);
    });
  }

  private toOrderRecord(orderData: any): OrderRecord {
    return new OrderRecord(
      orderData.symbol,
      orderData.status,
      orderData.type,
      orderData.side,
      +orderData.notional,
      +orderData.quantity,
      +orderData.filledQuantity,
      +orderData.limitPrice,
      +orderData.stopPrice,
      +orderData.expectedTotalCost,
    );
  }
}

export { AccountPerformanceDataMapper, PortfolioDataMapper };
