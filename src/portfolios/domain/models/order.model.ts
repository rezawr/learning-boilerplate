class Order {
  orderPrincipal: OrderPrincipal;

  constructor(orderPrincipal: OrderPrincipal) {
    this.orderPrincipal = orderPrincipal;
  }
}

class OrderPrincipal {
  id: string;
  clientOrderId: string;
  record: OrderRecord;

  constructor(id: string, clientOrderId: string, record: OrderRecord) {
    this.id = id;
    this.clientOrderId = clientOrderId;
    this.record = record;
  }
}

class OrderRecord {
  constructor(
    public ticker: string,
    public status: string,
    public type: string,
    public side: string,
    public notional: number,
    public quantity: number, // Original quantity when ordered by notional
    public filledQuantity: number, // How many current quantity that has been filled
    public limitPrice: number,
    public stopPrice: number,
    public expectedTotalCost: number,
  ) {}
}

export { Order, OrderRecord, OrderPrincipal };
