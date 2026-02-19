<template>
  <div :class="cardClasses">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  padding?: 'none' | 'small' | 'medium' | 'large';
  shadow?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  padding: 'medium',
  shadow: true,
});

const cardClasses = computed(() => {
  const base = 'bg-white rounded-lg';
  const paddings = {
    none: '',
    small: 'p-3',
    medium: 'p-6',
    large: 'p-8',
  };
  const shadow = props.shadow ? 'shadow-md' : '';
  
  return `${base} ${paddings[props.padding]} ${shadow}`;
});
</script>
