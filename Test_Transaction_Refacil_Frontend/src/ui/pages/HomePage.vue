<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
    <Navbar />
    
    <div class="container mx-auto px-4 max-w-7xl py-8">
      <header class="mb-10 text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
          <span class="text-3xl">💳</span>
        </div>
        <h1 class="text-5xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          Transaction Processing System
        </h1>
        <p class="text-lg text-gray-600">Manage your financial transactions with ease</p>
      </header>

      <div v-if="store.error" class="mb-6 animate-fade-in">
        <div class="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 shadow-md flex items-start gap-3">
          <span class="text-2xl">⚠️</span>
          <div class="flex-1">
            <p class="font-semibold text-red-800 mb-1">Error</p>
            <p class="text-red-700">{{ store.error }}</p>
          </div>
          <button @click="store.clearError()" class="text-red-500 hover:text-red-700 transition-colors">
            <span class="text-xl">✕</span>
          </button>
        </div>
      </div>

      <div v-if="successMessage" class="mb-6 animate-fade-in">
        <div class="bg-green-50 border-l-4 border-green-500 rounded-lg p-4 shadow-md flex items-start gap-3">
          <span class="text-2xl">✅</span>
          <div class="flex-1">
            <p class="font-semibold text-green-800 mb-1">Success!</p>
            <p class="text-green-700">{{ successMessage }}</p>
          </div>
          <button @click="successMessage = ''" class="text-green-500 hover:text-green-700 transition-colors">
            <span class="text-xl">✕</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-1 space-y-6">
          <ErrorBoundary
            title="Transaction Form Error"
            message="Unable to load the transaction form. Please try again."
            @retry="handleRefresh"
          >
            <div class="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 hover:shadow-2xl transition-shadow">
              <div class="flex items-center gap-3 mb-6">
                <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <span class="text-xl">➕</span>
                </div>
                <h2 class="text-2xl font-bold text-gray-800">New Transaction</h2>
              </div>
              <TransactionForm
                :loading="store.loading"
                @submit="handleCreateTransaction"
                ref="formRef"
              />
            </div>
          </ErrorBoundary>

          <div v-if="store.balance" class="animate-fade-in">
            <BalanceCard
              :balance="store.balance.balance"
              :user-id="store.balance.userId"
            />
          </div>
        </div>

        <div class="lg:col-span-2">
          <ErrorBoundary
            title="Transaction List Error"
            message="Unable to load transactions. Please try again."
            @retry="handleRefresh"
          >
            <div class="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 hover:shadow-2xl transition-shadow">
              <TransactionList
                :transactions="store.transactions"
                :loading="store.loading"
                @refresh="handleRefresh"
              />
            </div>
          </ErrorBoundary>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useTransactionStore } from '../stores/transactionStore';
import Navbar from '../organisms/Navbar.vue';
import ErrorBoundary from '../atoms/ErrorBoundary.vue';
import TransactionForm from '../molecules/TransactionForm.vue';
import BalanceCard from '../molecules/BalanceCard.vue';
import TransactionList from '../organisms/TransactionList.vue';
import type { CreateTransactionDto } from '@domain/repositories/ITransactionRepository';

const store = useTransactionStore();
const formRef = ref<InstanceType<typeof TransactionForm> | null>(null);
const successMessage = ref<string>('');

const handleCreateTransaction = async (data: CreateTransactionDto) => {
  try {
    await store.createTransaction(data);
    formRef.value?.resetForm();
    successMessage.value = `Transaction created successfully! ${data.type === 'deposit' ? '💰 Deposit' : '💸 Withdrawal'} of $${data.amount.toLocaleString()}`;
    
    // Refresh current user's data
    await handleRefresh();
    
    setTimeout(() => {
      successMessage.value = '';
    }, 5000);
  } catch (error) {
    console.error('Failed to create transaction:', error);
  }
};

const handleRefresh = async () => {
  try {
    await Promise.all([
      store.fetchMyTransactions(),
      store.fetchMyBalance(),
    ]);
  } catch (error) {
    console.error('Failed to refresh data:', error);
  }
};

onMounted(async () => {
  // Load current user's transactions and balance on mount
  await handleRefresh();
});
</script>
