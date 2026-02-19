<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
    <div class="max-w-md w-full">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
          <span class="text-3xl">🔐</span>
        </div>
        <h1 class="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Welcome Back
        </h1>
        <p class="text-gray-600">Sign in to your account</p>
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

        <LoginForm
          :loading="authStore.loading"
          @submit="handleLogin"
          ref="loginFormRef"
        />

        <div class="mt-6 text-center">
          <p class="text-gray-600">
            Don't have an account?
            <router-link
              to="/register"
              class="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
            >
              Sign up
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
import LoginForm from '../molecules/LoginForm.vue';
import type { LoginDto } from '@domain/repositories/IAuthRepository';

const router = useRouter();
const authStore = useAuthStore();
const loginFormRef = ref<InstanceType<typeof LoginForm> | null>(null);

const handleLogin = async (data: LoginDto) => {
  try {
    await authStore.login(data);
    router.push('/');
  } catch (error) {
    console.error('Login failed:', error);
  }
};
</script>
