<template>
  <div class="relative">
    <label :for="id" class="block text-sm font-medium text-gray-700 mb-1">
      {{ label }}
    </label>
    <div class="relative">
      <input
        :id="id"
        v-model="searchQuery"
        type="text"
        :placeholder="placeholder"
        class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        :class="{ 'border-red-500': error, 'border-gray-300': !error }"
        @input="handleSearch"
        @focus="showDropdown = true"
        @blur="handleBlur"
        autocomplete="off"
      />
      <div v-if="loading" class="absolute right-3 top-1/2 -translate-y-1/2">
        <svg class="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    </div>
    
    <div
      v-if="showDropdown && users.length > 0"
      class="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto"
    >
      <button
        v-for="user in users"
        :key="user.id"
        type="button"
        class="w-full px-4 py-3 text-left hover:bg-blue-50 focus:bg-blue-50 focus:outline-none transition-colors border-b border-gray-100 last:border-b-0"
        @mousedown.prevent="selectUser(user)"
      >
        <div class="font-medium text-gray-900">{{ user.name }}</div>
        <div class="text-sm text-gray-500">{{ user.email }}</div>
      </button>
    </div>
    
    <div
      v-if="showDropdown && searchQuery.length >= 2 && users.length === 0 && !loading"
      class="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-center text-gray-500"
    >
      No users found
    </div>
    
    <p v-if="error" class="mt-1 text-sm text-red-500">{{ error }}</p>
    
    <div v-if="selectedUser" class="mt-2 p-2 bg-blue-50 rounded-lg flex items-center justify-between">
      <div>
        <span class="text-sm font-medium text-blue-800">{{ selectedUser.name }}</span>
        <span class="text-sm text-blue-600 ml-2">({{ selectedUser.email }})</span>
      </div>
      <button
        type="button"
        class="text-blue-600 hover:text-blue-800"
        @click="clearSelection"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { HttpClient } from '@infrastructure/http/HttpClient';

interface User {
  id: string;
  name: string;
  email: string;
}

interface Props {
  id: string;
  label: string;
  placeholder?: string;
  error?: string;
  modelValue: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Search by name or email...',
  error: '',
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'user-selected': [user: User | null];
}>();

const httpClient = new HttpClient(import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000');

const searchQuery = ref('');
const users = ref<User[]>([]);
const selectedUser = ref<User | null>(null);
const showDropdown = ref(false);
const loading = ref(false);
let searchTimeout: ReturnType<typeof setTimeout> | null = null;

const handleSearch = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  
  if (searchQuery.value.length < 2) {
    users.value = [];
    return;
  }
  
  searchTimeout = setTimeout(async () => {
    loading.value = true;
    try {
      const response = await httpClient.get<User[]>(`/users/search?q=${encodeURIComponent(searchQuery.value)}`);
      users.value = Array.isArray(response) ? response : (response as any).data || [];
    } catch (error) {
      console.error('Error searching users:', error);
      users.value = [];
    } finally {
      loading.value = false;
    }
  }, 300);
};

const selectUser = (user: User) => {
  selectedUser.value = user;
  searchQuery.value = '';
  users.value = [];
  showDropdown.value = false;
  emit('update:modelValue', user.id);
  emit('user-selected', user);
};

const clearSelection = () => {
  selectedUser.value = null;
  searchQuery.value = '';
  emit('update:modelValue', '');
  emit('user-selected', null);
};

const handleBlur = () => {
  setTimeout(() => {
    showDropdown.value = false;
  }, 200);
};

watch(() => props.modelValue, (newValue) => {
  if (!newValue) {
    selectedUser.value = null;
    searchQuery.value = '';
  }
});
</script>
