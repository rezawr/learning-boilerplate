interface RapydExchangeRateRes {
  exchangeRate: {
    sell_currency: string;
    buy_currency: string;
    exchange_rate: number;
    fee_spread_rate: number;
    rate: number;
    conversion_fee: number;
    payment_fee: number;
    total_fee: number;
  };
}

export type { RapydExchangeRateRes };
