<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <BaseInput
      v-model="formData.name"
      label="👤 Full Name"
      type="text"
      placeholder="John Doe"
      required
      :error="errors.name"
      @blur="validateField('name')"
    />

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
      placeholder="At least 6 characters"
      required
      :error="errors.password"
      @blur="validateField('password')"
    />

    <BaseInput
      v-model="confirmPassword"
      label="🔒 Confirm Password"
      type="password"
      placeholder="Repeat your password"
      required
      :error="errors.confirmPassword"
      @blur="validateConfirmPassword"
    />

    <BaseButton
      type="submit"
      variant="primary"
      full-width
      :loading="loading"
      :disabled="!isFormValid"
    >
      ✨ Create Account
    </BaseButton>
  </form>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import BaseInput from '../atoms/BaseInput.vue';
import BaseButton from '../atoms/BaseButton.vue';
import type { RegisterDto } from '@domain/repositories/IAuthRepository';

interface Props {
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});

const emit = defineEmits<{
  submit: [data: RegisterDto];
}>();

const formData = ref<RegisterDto>({
  name: '',
  email: '',
  password: '',
});

const confirmPassword = ref('');

const errors = ref<Record<string, string>>({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const validateField = (field: keyof RegisterDto) => {
  errors.value[field] = '';

  if (field === 'name') {
    if (!formData.value.name) {
      errors.value.name = 'Name is required';
    } else if (formData.value.name.length < 2) {
      errors.value.name = 'Name must be at least 2 characters';
    }
  }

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
    } else if (formData.value.password.length < 6) {
      errors.value.password = 'Password must be at least 6 characters';
    }
  }
};

const validateConfirmPassword = () => {
  errors.value.confirmPassword = '';
  
  if (!confirmPassword.value) {
    errors.value.confirmPassword = 'Please confirm your password';
  } else if (confirmPassword.value !== formData.value.password) {
    errors.value.confirmPassword = 'Passwords do not match';
  }
};

const isFormValid = computed(() => {
  return (
    formData.value.name &&
    formData.value.email &&
    formData.value.password &&
    confirmPassword.value &&
    confirmPassword.value === formData.value.password
  );
});

const handleSubmit = () => {
  validateField('name');
  validateField('email');
  validateField('password');
  validateConfirmPassword();

  const hasErrors = Object.values(errors.value).some(error => error !== '');

  if (isFormValid.value && !hasErrors) {
    emit('submit', { ...formData.value });
  }
};

defineExpose({
  resetForm: () => {
    formData.value = { name: '', email: '', password: '' };
    confirmPassword.value = '';
    errors.value = { name: '', email: '', password: '', confirmPassword: '' };
  },
});
</script>
