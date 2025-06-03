class ExchangeRateRecord {
  constructor(
    public sellCurrency: string,
    public buyCurrency: string,
    public baseExchangeRate: number,
    public feeSpreadRate: number,
    public markedUpExchangeRate: number,
  ) {}
}

export { ExchangeRateRecord };
