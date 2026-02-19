import type { ITransactionRepository, CreateTransactionDto } from '@domain/repositories/ITransactionRepository';
import type { Transaction } from '@domain/entities/Transaction';
import type { Balance } from '@domain/entities/Balance';
import { HttpClient } from '../http/HttpClient';

export class TransactionRepository implements ITransactionRepository {
  constructor(private readonly httpClient: HttpClient) {}

  async createTransaction(data: CreateTransactionDto): Promise<Transaction> {
    const response = await this.httpClient.post<Transaction>('/transactions', data);
    if (!response.data) {
      throw new Error('Failed to create transaction');
    }
    return {
      ...response.data,
      timestamp: new Date(response.data.timestamp),
      createdAt: new Date(response.data.createdAt),
    };
  }

  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    const response = await this.httpClient.get<Transaction[]>(`/transactions/user/${userId}`);
    if (!response.data) {
      return [];
    }
    return response.data.map(tx => ({
      ...tx,
      timestamp: new Date(tx.timestamp),
      createdAt: new Date(tx.createdAt),
    }));
  }

  async getMyTransactions(): Promise<Transaction[]> {
    const response = await this.httpClient.get<Transaction[]>('/transactions/me/transactions');
    console.log('getMyTransactions response:', response);
    if (!response.data) {
      console.warn('No transactions data in response');
      return [];
    }
    return response.data.map(tx => ({
      ...tx,
      timestamp: new Date(tx.timestamp),
      createdAt: new Date(tx.createdAt),
    }));
  }

  async getUserBalance(userId: string): Promise<Balance> {
    const response = await this.httpClient.get<Balance>(`/transactions/balance/${userId}`);
    console.log('getUserBalance response:', response);
    if (!response.data) {
      throw new Error('Failed to get balance');
    }
    return response.data;
  }

  async getMyBalance(): Promise<Balance> {
    const response = await this.httpClient.get<Balance>('/transactions/me/balance');
    console.log('getMyBalance response:', response);
    if (!response.data) {
      throw new Error('Failed to get balance');
    }
    return response.data;
  }
}
