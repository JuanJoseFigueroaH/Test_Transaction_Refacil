import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import BaseInput from './BaseInput.vue';

describe('BaseInput', () => {
  it('renders input with label', () => {
    const wrapper = mount(BaseInput, {
      props: {
        label: 'Username',
        modelValue: '',
      },
    });

    expect(wrapper.find('label').text()).toContain('Username');
  });

  it('shows required asterisk when required', () => {
    const wrapper = mount(BaseInput, {
      props: {
        label: 'Email',
        required: true,
        modelValue: '',
      },
    });

    expect(wrapper.html()).toContain('*');
  });

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(BaseInput, {
      props: {
        modelValue: '',
      },
    });

    const input = wrapper.find('input');
    await input.setValue('test value');

    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['test value']);
  });

  it('displays error message', () => {
    const wrapper = mount(BaseInput, {
      props: {
        modelValue: '',
        error: 'This field is required',
      },
    });

    expect(wrapper.text()).toContain('This field is required');
  });

  it('applies error styles when error exists', () => {
    const wrapper = mount(BaseInput, {
      props: {
        modelValue: '',
        error: 'Invalid input',
      },
    });

    const input = wrapper.find('input');
    expect(input.classes()).toContain('border-red-300');
  });

  it('handles number type correctly', async () => {
    const wrapper = mount(BaseInput, {
      props: {
        type: 'number',
        modelValue: 0,
      },
    });

    const input = wrapper.find('input');
    await input.setValue('42');

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([42]);
  });
});
