<template>
  <div class="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-xl p-6 text-white">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <span class="text-2xl">💰</span>
        <p class="text-sm font-medium opacity-90">Current Balance</p>
      </div>
      <span class="text-2xl">💳</span>
    </div>
    <p class="text-5xl font-extrabold mb-3 tracking-tight">
      ${{ balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
    </p>
    <div class="flex items-center gap-2 text-sm opacity-90">
      <span>👤</span>
      <p class="font-medium">{{ userName }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAuthStore } from '../stores/authStore';

interface Props {
  balance: number;
  userId: string;
}

const props = defineProps<Props>();
const authStore = useAuthStore();

const userName = computed(() => {
  return authStore.user?.name || props.userId;
});
</script>
