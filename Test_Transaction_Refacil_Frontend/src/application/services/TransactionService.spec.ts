import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TransactionService } from './TransactionService';
import type { ITransactionRepository } from '@domain/repositories/ITransactionRepository';
import { TransactionType } from '@domain/entities/Transaction';

describe('TransactionService', () => {
  let service: TransactionService;
  let mockRepository: ITransactionRepository;

  beforeEach(() => {
    mockRepository = {
      createTransaction: vi.fn(),
      getTransactionsByUserId: vi.fn(),
      getUserBalance: vi.fn(),
    };
    service = new TransactionService(mockRepository);
  });

  describe('createTransaction', () => {
    it('should create a transaction successfully', async () => {
      const mockTransaction = {
        id: '1',
        transactionId: 'txn-123',
        userId: 'user-1',
        amount: 100,
        type: TransactionType.DEPOSIT,
        timestamp: new Date(),
        createdAt: new Date(),
      };

      vi.mocked(mockRepository.createTransaction).mockResolvedValue(mockTransaction);

      const result = await service.createTransaction({
        transaction_id: 'txn-123',
        user_id: 'user-1',
        amount: 100,
        type: 'deposit',
        timestamp: new Date().toISOString(),
      });

      expect(result).toEqual(mockTransaction);
      expect(mockRepository.createTransaction).toHaveBeenCalled();
    });

    it('should throw error for negative amount', async () => {
      await expect(
        service.createTransaction({
          transaction_id: 'txn-123',
          user_id: 'user-1',
          amount: -100,
          type: 'deposit',
          timestamp: new Date().toISOString(),
        })
      ).rejects.toThrow('Amount must be positive');
    });

    it('should throw error for zero amount', async () => {
      await expect(
        service.createTransaction({
          transaction_id: 'txn-123',
          user_id: 'user-1',
          amount: 0,
          type: 'deposit',
          timestamp: new Date().toISOString(),
        })
      ).rejects.toThrow('Amount must be positive');
    });
  });

  describe('getTransactionsByUserId', () => {
    it('should return transactions for a user', async () => {
      const mockTransactions = [
        {
          id: '1',
          transactionId: 'txn-1',
          userId: 'user-1',
          amount: 100,
          type: TransactionType.DEPOSIT,
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ];

      vi.mocked(mockRepository.getTransactionsByUserId).mockResolvedValue(mockTransactions);

      const result = await service.getTransactionsByUserId('user-1');

      expect(result).toEqual(mockTransactions);
      expect(mockRepository.getTransactionsByUserId).toHaveBeenCalledWith('user-1');
    });

    it('should throw error for empty userId', async () => {
      await expect(service.getTransactionsByUserId('')).rejects.toThrow('User ID is required');
    });
  });

  describe('getUserBalance', () => {
    it('should return user balance', async () => {
      const mockBalance = { userId: 'user-1', balance: 1000 };

      vi.mocked(mockRepository.getUserBalance).mockResolvedValue(mockBalance);

      const result = await service.getUserBalance('user-1');

      expect(result).toEqual(mockBalance);
      expect(mockRepository.getUserBalance).toHaveBeenCalledWith('user-1');
    });

    it('should throw error for empty userId', async () => {
      await expect(service.getUserBalance('')).rejects.toThrow('User ID is required');
    });
  });
});
