import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTransactionStore } from './transactionStore';

vi.mock('@infrastructure/http/HttpClient', () => ({
  HttpClient: vi.fn().mockImplementation(() => ({
    get: vi.fn(),
    post: vi.fn(),
  })),
}));

describe('TransactionStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have empty transactions array', () => {
      const store = useTransactionStore();
      expect(store.transactions).toEqual([]);
    });

    it('should have null balance', () => {
      const store = useTransactionStore();
      expect(store.balance).toBeNull();
    });

    it('should not be loading', () => {
      const store = useTransactionStore();
      expect(store.loading).toBe(false);
    });

    it('should have null error', () => {
      const store = useTransactionStore();
      expect(store.error).toBeNull();
    });
  });

  describe('setLoading', () => {
    it('should set loading state', () => {
      const store = useTransactionStore();
      
      store.setLoading(true);
      expect(store.loading).toBe(true);
      
      store.setLoading(false);
      expect(store.loading).toBe(false);
    });
  });

  describe('setError', () => {
    it('should set error message', () => {
      const store = useTransactionStore();
      
      store.setError('Test error');
      expect(store.error).toBe('Test error');
    });
  });

  describe('clearError', () => {
    it('should clear error message', () => {
      const store = useTransactionStore();
      
      store.setError('Test error');
      expect(store.error).toBe('Test error');
      
      store.clearError();
      expect(store.error).toBeNull();
    });
  });

  describe('setTransactions', () => {
    it('should set transactions array', () => {
      const store = useTransactionStore();
      const transactions = [
        {
          id: '1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit' as const,
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ];
      
      store.setTransactions(transactions);
      expect(store.transactions).toEqual(transactions);
    });
  });

  describe('setBalance', () => {
    it('should set balance', () => {
      const store = useTransactionStore();
      const balance = { userId: 'user-1', balance: 500 };
      
      store.setBalance(balance);
      expect(store.balance).toEqual(balance);
    });
  });

  describe('addTransaction', () => {
    it('should add transaction to the beginning of array', () => {
      const store = useTransactionStore();
      const existingTransaction = {
        id: '1',
        transactionId: 'txn-001',
        userId: 'user-1',
        amount: 100,
        type: 'deposit' as const,
        timestamp: new Date(),
        createdAt: new Date(),
      };
      const newTransaction = {
        id: '2',
        transactionId: 'txn-002',
        userId: 'user-1',
        amount: 50,
        type: 'withdraw' as const,
        timestamp: new Date(),
        createdAt: new Date(),
      };
      
      store.setTransactions([existingTransaction]);
      store.addTransaction(newTransaction);
      
      expect(store.transactions).toHaveLength(2);
      expect(store.transactions[0]).toEqual(newTransaction);
    });
  });

  describe('computed properties', () => {
    it('hasTransactions should return true when transactions exist', () => {
      const store = useTransactionStore();
      store.setTransactions([
        {
          id: '1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit' as const,
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ]);
      
      expect(store.hasTransactions).toBe(true);
    });

    it('hasTransactions should return false when no transactions', () => {
      const store = useTransactionStore();
      expect(store.hasTransactions).toBe(false);
    });

    it('transactionCount should return correct count', () => {
      const store = useTransactionStore();
      store.setTransactions([
        {
          id: '1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit' as const,
          timestamp: new Date(),
          createdAt: new Date(),
        },
        {
          id: '2',
          transactionId: 'txn-002',
          userId: 'user-1',
          amount: 50,
          type: 'withdraw' as const,
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ]);
      
      expect(store.transactionCount).toBe(2);
    });
  });
});
