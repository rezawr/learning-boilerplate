class CustomerRmAssignmentRecord {
  constructor(
    public rmId: string,
    public customerId: number,
    public rmName?: string,
    public createdAt?: Date,
  ) {}
}

export { CustomerRmAssignmentRecord };
