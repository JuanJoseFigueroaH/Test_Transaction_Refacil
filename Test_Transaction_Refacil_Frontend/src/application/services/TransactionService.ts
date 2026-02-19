import type { CreateTransactionDto } from '@domain/repositories/ITransactionRepository';
import type { Transaction } from '@domain/entities/Transaction';
import type { Balance } from '@domain/entities/Balance';
import { TransactionRepository } from '@infrastructure/repositories/TransactionRepository';

export class TransactionService {
  constructor(private readonly repository: TransactionRepository) {}

  async createTransaction(data: CreateTransactionDto): Promise<Transaction> {
    if (data.amount <= 0) {
      throw new Error('Amount must be positive');
    }
    return await this.repository.createTransaction(data);
  }

  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return await this.repository.getTransactionsByUserId(userId);
  }

  async getMyTransactions(): Promise<Transaction[]> {
    return await this.repository.getMyTransactions();
  }

  async getUserBalance(userId: string): Promise<Balance> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    return await this.repository.getUserBalance(userId);
  }

  async getMyBalance(): Promise<Balance> {
    return await this.repository.getMyBalance();
  }
}
