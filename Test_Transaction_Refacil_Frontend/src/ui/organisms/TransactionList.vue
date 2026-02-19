<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
          <span class="text-xl">📊</span>
        </div>
        <div>
          <h2 class="text-2xl font-bold text-gray-800">Transaction History</h2>
          <p class="text-sm text-gray-500">{{ transactions.length }} transaction{{ transactions.length !== 1 ? 's' : '' }}</p>
        </div>
      </div>
      <BaseButton
        variant="secondary"
        size="sm"
        @click="$emit('refresh')"
        :loading="loading"
      >
        🔄 Refresh
      </BaseButton>
    </div>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin text-4xl mb-3">⏳</div>
      <p class="text-gray-500 font-medium">Loading transactions...</p>
    </div>

    <div v-else-if="transactions.length === 0" class="text-center py-12">
      <div class="text-6xl mb-4">📭</div>
      <p class="text-xl font-semibold text-gray-700 mb-2">No transactions yet</p>
      <p class="text-gray-500">Create your first transaction to get started</p>
    </div>

    <div v-else class="space-y-3 max-h-[600px] overflow-y-auto pr-2">
      <TransactionCard
        v-for="transaction in transactions"
        :key="transaction.id"
        :transaction="transaction"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import TransactionCard from '../molecules/TransactionCard.vue';
import BaseButton from '../atoms/BaseButton.vue';
import type { Transaction } from '@domain/entities/Transaction';

interface Props {
  transactions: Transaction[];
  loading?: boolean;
}

defineProps<Props>();

defineEmits<{
  refresh: [];
}>();
</script>
