export class TransactionCreatedEvent {
  constructor(
    public readonly transactionId: string,
    public readonly userId: string,
    public readonly amount: number,
    public readonly type: string,
    public readonly timestamp: Date,
  ) {}
}
