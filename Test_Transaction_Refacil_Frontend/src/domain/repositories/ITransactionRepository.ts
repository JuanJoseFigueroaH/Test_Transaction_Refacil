import type { Transaction } from '../entities/Transaction';

export interface CreateTransactionDto {
  transaction_id?: string;
  user_id?: string;
  amount: number;
  type: string;
  timestamp?: string;
}

export interface ITransactionRepository {
  createTransaction(data: CreateTransactionDto): Promise<Transaction>;
  getTransactionsByUserId(userId: string): Promise<Transaction[]>;
  getUserBalance(userId: string): Promise<{ userId: string; balance: number }>;
}
