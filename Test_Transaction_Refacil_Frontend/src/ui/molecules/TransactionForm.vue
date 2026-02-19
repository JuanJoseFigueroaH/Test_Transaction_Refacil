<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <BaseSelect
      id="type"
      v-model="formData.type"
      label="📝 Transaction Type"
      :options="transactionTypes"
      required
      :error="errors.type"
    />

    <UserAutocomplete
      v-if="formData.type === 'transfer'"
      id="user_id"
      v-model="formData.user_id"
      label="👤 Recipient (Transfer to)"
      placeholder="Search recipient by name or email..."
      :error="errors.user_id"
    />

    <BaseInput
      id="amount"
      v-model.number="formData.amount"
      label="💵 Amount"
      type="number"
      placeholder="0.00"
      :min="0.01"
      :step="0.01"
      required
      :error="errors.amount"
      @blur="validateField('amount')"
    />

    <BaseButton
      type="submit"
      variant="primary"
      full-width
      :loading="loading"
      :disabled="!isFormValid"
    >
      {{ buttonLabel }}
    </BaseButton>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import BaseInput from '../atoms/BaseInput.vue';
import BaseSelect from '../atoms/BaseSelect.vue';
import BaseButton from '../atoms/BaseButton.vue';
import UserAutocomplete from './UserAutocomplete.vue';
import type { CreateTransactionDto } from '@domain/repositories/ITransactionRepository';

interface Props {
  loading?: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  submit: [data: CreateTransactionDto];
}>();

const formData = ref({
  user_id: '',
  amount: 0,
  type: '',
});

const errors = ref({
  user_id: '',
  amount: '',
  type: '',
});

const transactionTypes = [
  { value: 'deposit', label: '💰 Deposit (Add to my account)' },
  { value: 'transfer', label: '💸 Transfer (Send to another user)' },
  { value: 'withdraw', label: '🏧 Withdraw (From my account)' },
];

const buttonLabel = computed(() => {
  switch (formData.value.type) {
    case 'deposit': return '💰 Deposit';
    case 'transfer': return '💸 Transfer';
    case 'withdraw': return '🏧 Withdraw';
    default: return '✨ Submit';
  }
});

const validateField = (field: keyof typeof formData.value) => {
  errors.value[field] = '';
  
  // user_id only required for transfers
  if (field === 'user_id' && formData.value.type !== 'transfer') {
    return true;
  }
  
  if (!formData.value[field]) {
    errors.value[field] = 'This field is required';
    return false;
  }
  
  if (field === 'amount' && formData.value.amount <= 0) {
    errors.value.amount = 'Amount must be greater than 0';
    return false;
  }
  
  return true;
};

const isFormValid = computed(() => {
  const baseValid = formData.value.amount > 0 && formData.value.type;
  
  // For transfers, require recipient
  if (formData.value.type === 'transfer') {
    return baseValid && formData.value.user_id;
  }
  
  // For deposits and withdrawals, no recipient needed
  return baseValid;
});

const handleSubmit = () => {
  let isValid = true;
  
  (Object.keys(formData.value) as Array<keyof typeof formData.value>).forEach((field) => {
    if (!validateField(field)) {
      isValid = false;
    }
  });
  
  if (isValid) {
    emit('submit', {
      ...formData.value,
      timestamp: new Date().toISOString(),
    });
  }
};

const resetForm = () => {
  formData.value = {
    user_id: '',
    amount: 0,
    type: '',
  };
  errors.value = {
    user_id: '',
    amount: '',
    type: '',
  };
};

defineExpose({ resetForm });
</script>
