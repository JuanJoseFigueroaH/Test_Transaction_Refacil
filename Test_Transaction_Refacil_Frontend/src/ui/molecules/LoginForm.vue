<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <BaseInput
      v-model="formData.email"
      label="📧 Email"
      type="email"
      placeholder="user@example.com"
      required
      :error="errors.email"
      @blur="validateField('email')"
    />

    <BaseInput
      v-model="formData.password"
      label="🔒 Password"
      type="password"
      placeholder="Enter your password"
      required
      :error="errors.password"
      @blur="validateField('password')"
    />

    <BaseButton
      type="submit"
      variant="primary"
      full-width
      :loading="loading"
      :disabled="!isFormValid"
    >
      🚀 Login
    </BaseButton>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import BaseInput from '../atoms/BaseInput.vue';
import BaseButton from '../atoms/BaseButton.vue';
import type { LoginDto } from '@domain/repositories/IAuthRepository';

interface Props {
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

const emit = defineEmits<{
  submit: [data: LoginDto];
}>();

const formData = ref<LoginDto>({
  email: '',
  password: '',
});

const errors = ref<Record<string, string>>({
  email: '',
  password: '',
});

const validateField = (field: keyof LoginDto) => {
  errors.value[field] = '';

  if (field === 'email') {
    if (!formData.value.email) {
      errors.value.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
      errors.value.email = 'Invalid email format';
    }
  }

  if (field === 'password') {
    if (!formData.value.password) {
      errors.value.password = 'Password is required';
    }
  }
};

const isFormValid = computed(() => {
  return formData.value.email && formData.value.password;
});

const handleSubmit = () => {
  validateField('email');
  validateField('password');

  if (isFormValid.value && !errors.value.email && !errors.value.password) {
    emit('submit', { ...formData.value });
  }
};

defineExpose({
  resetForm: () => {
    formData.value = { email: '', password: '' };
    errors.value = { email: '', password: '' };
  },
});
</script>
