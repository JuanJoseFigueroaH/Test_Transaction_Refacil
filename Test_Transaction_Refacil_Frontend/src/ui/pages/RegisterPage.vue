<template>
  <div class="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl mb-4 shadow-lg">
          <span class="text-3xl">✨</span>
        </div>
        <h1 class="text-4xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
          Create Account
        </h1>
        <p class="text-gray-600">Join us and start managing your transactions</p>
      </div>

      <div class="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div v-if="authStore.error" class="mb-6 animate-fade-in">
          <div class="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div class="flex-1">
              <p class="font-semibold text-red-800 mb-1">Error</p>
              <p class="text-red-700">{{ authStore.error }}</p>
            </div>
            <button @click="authStore.clearError()" class="text-red-500 hover:text-red-700 transition-colors">
              <span class="text-xl">✕</span>
            </button>
          </div>
        </div>

        <RegisterForm
          :loading="authStore.loading"
          @submit="handleRegister"
          ref="registerFormRef"
        />

        <div class="mt-6 text-center">
          <p class="text-gray-600">
            Already have an account?
            <router-link
              to="/login"
              class="text-purple-600 hover:text-purple-700 font-semibold transition-colors"
            >
              Sign in
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import RegisterForm from '../molecules/RegisterForm.vue';
import type { RegisterDto } from '@domain/repositories/IAuthRepository';

const router = useRouter();
const authStore = useAuthStore();
const registerFormRef = ref<InstanceType<typeof RegisterForm> | null>(null);

const handleRegister = async (data: RegisterDto) => {
  try {
    await authStore.register(data);
    router.push('/');
  } catch (error) {
    console.error('Registration failed:', error);
  }
};
</script>
