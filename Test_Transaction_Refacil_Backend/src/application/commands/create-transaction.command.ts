import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';

export class CreateTransactionCommand {
  constructor(
    public readonly transactionId: string,
    public readonly userId: string,
    public readonly amount: number,
    public readonly type: TransactionType,
    public readonly timestamp: Date,
  ) {}
}
