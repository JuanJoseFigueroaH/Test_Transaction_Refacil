import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, AuthResponse } from '@domain/entities/User';
import type { RegisterDto, LoginDto } from '@domain/repositories/IAuthRepository';
import { container } from '@infrastructure/di/container';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  const authService = container.authService;

  function setAuthState(authResponse: AuthResponse) {
    token.value = authResponse.access_token;
    user.value = authResponse.user;
  }

  function clearAuthState() {
    token.value = null;
    user.value = null;
  }

  async function register(data: RegisterDto) {
    try {
      loading.value = true;
      error.value = null;

      const response = await authService.register(data);
      setAuthState(response);

      return response;
    } catch (err: any) {
      error.value = err.message || 'Registration failed';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function login(data: LoginDto) {
    try {
      loading.value = true;
      error.value = null;

      const response = await authService.login(data);
      setAuthState(response);

      return response;
    } catch (err: any) {
      error.value = err.message || 'Login failed';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    clearAuthState();
  }

  function clearError() {
    error.value = null;
  }

  function getToken(): string | null {
    return token.value;
  }

  function getUser(): User | null {
    return user.value;
  }

  function getUserId(): string | null {
    return user.value?.id || null;
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    register,
    login,
    logout,
    clearError,
    getToken,
    getUser,
    getUserId,
  };
}, {
  persist: {
    key: 'auth-store',
    storage: sessionStorage,
    pick: ['token', 'user'],
  },
});
