<template>
    <div v-if="message" class="error-alert" role="alert">
      <span class="error-icon">⚠️</span>
      <span class="error-message">{{ message }}</span>
      <button v-if="dismissible" @click="handleDismiss" class="dismiss-btn" aria-label="Dismiss">
        ✕
      </button>
    </div>
  </template>
  
  <script setup lang="ts">
  interface Props {
    message: string | null;
    dismissible?: boolean;
  }
  
  interface Emits {
    (e: 'dismiss'): void;
  }
  
  withDefaults(defineProps<Props>(), {
    dismissible: true,
  });
  
  const emit = defineEmits<Emits>();
  
  const handleDismiss = () => {
    emit('dismiss');
  };
  </script>
  
  <style scoped>
  .error-alert {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    background-color: #ffebee;
    border: 1px solid #ef5350;
    border-radius: 4px;
    margin-bottom: 16px;
  }
  
  .error-icon {
    font-size: 20px;
    flex-shrink: 0;
  }
  
  .error-message {
    flex: 1;
    color: #c62828;
    font-size: 14px;
  }
  
  .dismiss-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #c62828;
    font-size: 18px;
    padding: 4px 8px;
    line-height: 1;
    transition: opacity 0.2s;
  }
  
  .dismiss-btn:hover {
    opacity: 0.7;
  }
  </style>