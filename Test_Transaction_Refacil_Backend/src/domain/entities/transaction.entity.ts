import { TransactionType } from '../value-objects/transaction-type.value-object';

export class Transaction {
  constructor(
    public readonly id: string,
    public readonly transactionId: string,
    public readonly userId: string,
    public readonly amount: number,
    public readonly type: TransactionType,
    public readonly timestamp: Date,
    public readonly createdAt?: Date,
  ) {}

  static create(
    id: string,
    transactionId: string,
    userId: string,
    amount: number,
    type: TransactionType,
    timestamp: Date,
  ): Transaction {
    return new Transaction(id, transactionId, userId, amount, type, timestamp);
  }

  isDeposit(): boolean {
    return this.type === TransactionType.DEPOSIT;
  }

  isWithdraw(): boolean {
    return this.type === TransactionType.WITHDRAW;
  }
}
