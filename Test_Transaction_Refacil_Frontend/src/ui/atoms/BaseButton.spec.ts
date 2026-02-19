import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseButton from './BaseButton.vue';

describe('BaseButton', () => {
  it('renders button with text', () => {
    const wrapper = mount(BaseButton, {
      slots: {
        default: 'Click me',
      },
    });

    expect(wrapper.text()).toBe('Click me');
  });

  it('emits click event when clicked', async () => {
    const wrapper = mount(BaseButton);

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeTruthy();
  });

  it('does not emit click when disabled', async () => {
    const wrapper = mount(BaseButton, {
      props: {
        disabled: true,
      },
    });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toBeFalsy();
  });

  it('shows loading state', () => {
    const wrapper = mount(BaseButton, {
      props: {
        loading: true,
      },
      slots: {
        default: 'Submit',
      },
    });

    expect(wrapper.html()).toContain('⏳');
  });

  it('applies primary variant classes', () => {
    const wrapper = mount(BaseButton, {
      props: {
        variant: 'primary',
      },
    });

    expect(wrapper.classes()).toContain('bg-primary-600');
  });

  it('applies full width class', () => {
    const wrapper = mount(BaseButton, {
      props: {
        fullWidth: true,
      },
    });

    expect(wrapper.classes()).toContain('w-full');
  });
});
