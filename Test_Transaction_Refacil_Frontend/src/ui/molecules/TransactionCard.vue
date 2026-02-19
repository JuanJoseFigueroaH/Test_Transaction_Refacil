<template>
  <div class="bg-white border-l-4 rounded-xl p-4 shadow-md hover:shadow-lg transition-all hover:scale-[1.02]"
       :class="borderClass">
    <div class="flex justify-between items-start gap-4">
      <div class="flex-1">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-2xl">{{ typeIcon }}</span>
          <span
            class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
            :class="typeClass"
          >
            {{ typeLabel }}
          </span>
          <span class="text-xs text-gray-400 font-medium">
            {{ formattedDate }}
          </span>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-gray-500 flex items-center gap-1">
            <span>🔖</span>
            <span class="font-mono">{{ transaction.transactionId }}</span>
          </p>
          <p class="text-xs text-gray-500 flex items-center gap-1">
            <span>{{ userIcon }}</span>
            <span class="font-medium">{{ userDisplayName }}</span>
          </p>
        </div>
      </div>
      <div class="text-right">
        <p
          class="text-3xl font-extrabold tracking-tight"
          :class="amountClass"
        >
          {{ formattedAmount }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Transaction } from '@domain/entities/Transaction';
import { TransactionType } from '@domain/entities/Transaction';
import { useAuthStore } from '../stores/authStore';

interface Props {
  transaction: Transaction;
}

const props = defineProps<Props>();
const authStore = useAuthStore();

const isOwnTransaction = computed(() => {
  return props.transaction.userId === authStore.user?.id;
});

const typeIcon = computed(() => {
  if (props.transaction.type === TransactionType.DEPOSIT) return '💰';
  if (props.transaction.type === TransactionType.WITHDRAW) return '💸';
  return '💰';
});

const typeLabel = computed(() => {
  if (props.transaction.type === TransactionType.DEPOSIT && isOwnTransaction.value) {
    return 'Deposit to my account';
  }
  if (props.transaction.type === TransactionType.WITHDRAW) {
    return 'Withdraw';
  }
  return props.transaction.type;
});

const userIcon = computed(() => {
  if (isOwnTransaction.value) return '🏦';
  return '👤';
});

const userDisplayName = computed(() => {
  if (isOwnTransaction.value) {
    return `My account (${authStore.user?.name || 'Me'})`;
  }
  return props.transaction.userId;
});

const borderClass = computed(() => {
  return props.transaction.type === TransactionType.DEPOSIT
    ? 'border-green-500'
    : 'border-red-500';
});

const typeClass = computed(() => {
  return props.transaction.type === TransactionType.DEPOSIT
    ? 'bg-green-100 text-green-700'
    : 'bg-red-100 text-red-700';
});

const amountClass = computed(() => {
  return props.transaction.type === TransactionType.DEPOSIT
    ? 'text-green-600'
    : 'text-red-600';
});

const formattedAmount = computed(() => {
  const sign = props.transaction.type === TransactionType.DEPOSIT ? '+' : '-';
  return `${sign}$${props.transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
});

const formattedDate = computed(() => {
  return new Date(props.transaction.timestamp).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});
</script>
