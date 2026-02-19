import { Transaction } from './transaction.entity';
import { TransactionType } from '../value-objects/transaction-type.value-object';

describe('Transaction Entity', () => {
  it('should create a transaction entity', () => {
    const transaction = Transaction.create(
      '1',
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    expect(transaction).toBeDefined();
    expect(transaction.id).toBe('1');
    expect(transaction.transactionId).toBe('txn-123');
    expect(transaction.userId).toBe('user-1');
    expect(transaction.amount).toBe(100);
    expect(transaction.type).toBe(TransactionType.DEPOSIT);
  });

  it('should identify deposit transaction', () => {
    const transaction = Transaction.create(
      '1',
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    expect(transaction.isDeposit()).toBe(true);
    expect(transaction.isWithdraw()).toBe(false);
  });

  it('should identify withdraw transaction', () => {
    const transaction = Transaction.create(
      '1',
      'txn-123',
      'user-1',
      100,
      TransactionType.WITHDRAW,
      new Date(),
    );

    expect(transaction.isWithdraw()).toBe(true);
    expect(transaction.isDeposit()).toBe(false);
  });
});
