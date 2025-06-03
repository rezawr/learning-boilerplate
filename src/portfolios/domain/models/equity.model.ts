import { CURRENCY } from 'src/common/currency';

class Equity {
  totalValue: number;
  currency: CURRENCY;
  cash: CashInEquityRecord;
  stocks: {
    totalValue: number;
    percentageOfEquity: number;
    breakdown: StockInEquityRecord[];
  };

  constructor(
    totalEquityValue: number,
    currency: CURRENCY,
    cash: CashInEquityRecord,
    totalStocksValue: number,
    stocks: StockInEquityRecord[],
  ) {
    this.totalValue = totalEquityValue;
    this.currency = currency;
    this.cash = cash;

    const totalStocksPercentageInEquity: number = stocks.reduce(
      (accumulator, stock) => accumulator + stock.percentageOfEquity,
      0,
    );

    this.stocks = {
      totalValue: totalStocksValue,
      percentageOfEquity: totalStocksPercentageInEquity,
      breakdown: stocks,
    };
  }
}

class CashInEquityRecord {
  constructor(
    public cashBalance: number,
    public currency: CURRENCY,
    public percentageOfEquity: number,
  ) {}
}

class StockInEquityRecord {
  constructor(
    public ticker: string,
    public name: string,
    public quantity: number,
    public costBasis: number,
    public marketValue: number,
    public side: string,
    public priorClose: number,
    public availableForTradingQuantity: number,
    public averagePrice: number,
    public marketPrice: number,
    public unrealizedPL: number,
    // public unrealizedDayPLPercent: number,
    public unrealizedDayPL: number,
    public percentageOfEquity: number,
  ) {}

  get unrealizedDayPLPercent(): number {
    const marketValue = Number(this.marketValue);
    const costBasis = Number(this.costBasis);
    const unrealizedDayPLPercent = (marketValue - costBasis) / costBasis;
    return unrealizedDayPLPercent;
  }
}

class StockInEquityPrincipal {
  stockId: number;
  record: StockInEquityRecord;

  constructor(stockId: number, record: StockInEquityRecord) {
    this.stockId = stockId;
    this.record = record;
  }
}

export {
  Equity,
  CashInEquityRecord,
  StockInEquityRecord,
  StockInEquityPrincipal,
};
