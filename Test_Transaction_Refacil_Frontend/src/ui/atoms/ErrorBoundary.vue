<template>
  <div v-if="hasError" class="error-boundary">
    <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
      <div class="text-red-500 text-4xl mb-4">⚠️</div>
      <h3 class="text-lg font-semibold text-red-800 mb-2">
        {{ title }}
      </h3>
      <p class="text-red-600 mb-4">
        {{ message }}
      </p>
      <div v-if="showDetails && errorDetails" class="mb-4">
        <details class="text-left">
          <summary class="cursor-pointer text-sm text-red-500 hover:text-red-700">
            Technical Details
          </summary>
          <pre class="mt-2 p-3 bg-red-100 rounded text-xs overflow-auto text-red-800">{{ errorDetails }}</pre>
        </details>
      </div>
      <div class="flex justify-center gap-3">
        <button
          @click="retry"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
        <button
          v-if="showHomeButton"
          @click="goHome"
          class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Go Home
        </button>
      </div>
    </div>
  </div>
  <slot v-else></slot>
</template>

<script setup lang="ts">
import { ref, onErrorCaptured, provide } from 'vue';
import { useRouter } from 'vue-router';

interface Props {
  title?: string;
  message?: string;
  showDetails?: boolean;
  showHomeButton?: boolean;
  onError?: (error: Error) => void;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Something went wrong',
  message: 'An unexpected error occurred. Please try again.',
  showDetails: false,
  showHomeButton: true,
});

const emit = defineEmits<{
  error: [error: Error];
  retry: [];
}>();

const router = useRouter();
const hasError = ref(false);
const errorDetails = ref<string | null>(null);

onErrorCaptured((error: Error, instance, info) => {
  hasError.value = true;
  errorDetails.value = `${error.name}: ${error.message}\n\nComponent: ${info}`;
  
  console.error('ErrorBoundary caught error:', error);
  
  if (props.onError) {
    props.onError(error);
  }
  
  emit('error', error);
  
  return false;
});

const retry = () => {
  hasError.value = false;
  errorDetails.value = null;
  emit('retry');
};

const goHome = () => {
  hasError.value = false;
  errorDetails.value = null;
  router.push('/');
};

const reset = () => {
  hasError.value = false;
  errorDetails.value = null;
};

provide('errorBoundaryReset', reset);

defineExpose({ reset, hasError });
</script>

<style scoped>
.error-boundary {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
</style>
