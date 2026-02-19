import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useAuthStore } from './authStore';

describe('AuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    sessionStorage.clear();
  });

  describe('initial state', () => {
    it('should have null token initially', () => {
      const store = useAuthStore();
      expect(store.token).toBeNull();
    });

    it('should have null user initially', () => {
      const store = useAuthStore();
      expect(store.user).toBeNull();
    });

    it('should not be authenticated initially', () => {
      const store = useAuthStore();
      expect(store.isAuthenticated).toBe(false);
    });
  });

  describe('setAuth', () => {
    it('should set token and user', () => {
      const store = useAuthStore();
      const user = { id: 'user-1', email: 'test@example.com', name: 'Test User' };
      
      store.setAuth('test-token', user);
      
      expect(store.token).toBe('test-token');
      expect(store.user).toEqual(user);
      expect(store.isAuthenticated).toBe(true);
    });
  });

  describe('logout', () => {
    it('should clear token and user', () => {
      const store = useAuthStore();
      const user = { id: 'user-1', email: 'test@example.com', name: 'Test User' };
      
      store.setAuth('test-token', user);
      expect(store.isAuthenticated).toBe(true);
      
      store.logout();
      
      expect(store.token).toBeNull();
      expect(store.user).toBeNull();
      expect(store.isAuthenticated).toBe(false);
    });
  });

  describe('getters', () => {
    it('isAuthenticated should return true when token exists', () => {
      const store = useAuthStore();
      store.setAuth('test-token', { id: '1', email: 'test@test.com', name: 'Test' });
      
      expect(store.isAuthenticated).toBe(true);
    });

    it('isAuthenticated should return false when token is null', () => {
      const store = useAuthStore();
      
      expect(store.isAuthenticated).toBe(false);
    });

    it('userId should return user id when authenticated', () => {
      const store = useAuthStore();
      store.setAuth('test-token', { id: 'user-123', email: 'test@test.com', name: 'Test' });
      
      expect(store.userId).toBe('user-123');
    });

    it('userId should return null when not authenticated', () => {
      const store = useAuthStore();
      
      expect(store.userId).toBeNull();
    });
  });
});
