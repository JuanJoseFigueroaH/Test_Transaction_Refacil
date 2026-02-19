import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Transaction } from '@domain/entities/Transaction';
import type { Balance } from '@domain/entities/Balance';
import { transactionService } from '@infrastructure/di/container';
import type { CreateTransactionDto } from '@domain/repositories/ITransactionRepository';

export const useTransactionStore = defineStore('transaction', () => {
  const transactions = ref<Transaction[]>([]);
  const balance = ref<Balance | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed properties
  const hasTransactions = computed(() => transactions.value.length > 0);
  const transactionCount = computed(() => transactions.value.length);

  async function createTransaction(data: CreateTransactionDto) {
    loading.value = true;
    error.value = null;
    try {
      const transaction = await transactionService.createTransaction(data);
      transactions.value.unshift(transaction);
      // Refresh current user's balance after transaction
      await fetchMyBalance();
      return transaction;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create transaction';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchTransactions(userId: string) {
    loading.value = true;
    error.value = null;
    try {
      transactions.value = await transactionService.getTransactionsByUserId(userId);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch transactions';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMyTransactions() {
    loading.value = true;
    error.value = null;
    try {
      transactions.value = await transactionService.getMyTransactions();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch transactions';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchBalance(userId: string) {
    loading.value = true;
    error.value = null;
    try {
      balance.value = await transactionService.getUserBalance(userId);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch balance';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMyBalance() {
    loading.value = true;
    error.value = null;
    try {
      balance.value = await transactionService.getMyBalance();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch balance';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function setLoading(value: boolean) {
    loading.value = value;
  }

  function setError(message: string) {
    error.value = message;
  }

  function clearError() {
    error.value = null;
  }

  function setTransactions(txs: Transaction[]) {
    transactions.value = txs;
  }

  function setBalance(bal: Balance) {
    balance.value = bal;
  }

  function addTransaction(tx: Transaction) {
    transactions.value.unshift(tx);
  }

  return {
    transactions,
    balance,
    loading,
    error,
    hasTransactions,
    transactionCount,
    createTransaction,
    fetchTransactions,
    fetchMyTransactions,
    fetchBalance,
    fetchMyBalance,
    setLoading,
    setError,
    clearError,
    setTransactions,
    setBalance,
    addTransaction,
  };
});
