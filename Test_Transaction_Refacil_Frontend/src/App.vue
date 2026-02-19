<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from '@ui/stores/authStore';
import { setAuthCallbacks } from '@infrastructure/http/HttpClient';

onMounted(() => {
  const authStore = useAuthStore();
  setAuthCallbacks(
    () => authStore.getToken(),
    () => authStore.logout()
  );
});
</script>
