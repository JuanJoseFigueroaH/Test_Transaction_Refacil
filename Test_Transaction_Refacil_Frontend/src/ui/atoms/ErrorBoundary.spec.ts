import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createWebHistory } from 'vue-router';
import ErrorBoundary from './ErrorBoundary.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: { template: '<div>Home</div>' } }],
});

describe('ErrorBoundary', () => {
  describe('rendering', () => {
    it('should render slot content when no error', () => {
      const wrapper = mount(ErrorBoundary, {
        global: {
          plugins: [router],
        },
        slots: {
          default: '<div class="test-content">Test Content</div>',
        },
      });

      expect(wrapper.find('.test-content').exists()).toBe(true);
      expect(wrapper.find('.error-boundary').exists()).toBe(false);
    });

    it('should use default props', () => {
      const wrapper = mount(ErrorBoundary, {
        global: {
          plugins: [router],
        },
      });

      expect(wrapper.vm.title).toBe('Something went wrong');
      expect(wrapper.vm.message).toBe('An unexpected error occurred. Please try again.');
    });

    it('should accept custom props', () => {
      const wrapper = mount(ErrorBoundary, {
        global: {
          plugins: [router],
        },
        props: {
          title: 'Custom Title',
          message: 'Custom Message',
          showDetails: true,
          showHomeButton: false,
        },
      });

      expect(wrapper.vm.title).toBe('Custom Title');
      expect(wrapper.vm.message).toBe('Custom Message');
    });
  });

  describe('methods', () => {
    it('should expose reset method', () => {
      const wrapper = mount(ErrorBoundary, {
        global: {
          plugins: [router],
        },
      });

      expect(typeof wrapper.vm.reset).toBe('function');
    });

    it('should expose hasError ref', () => {
      const wrapper = mount(ErrorBoundary, {
        global: {
          plugins: [router],
        },
      });

      expect(wrapper.vm.hasError).toBe(false);
    });
  });
});
