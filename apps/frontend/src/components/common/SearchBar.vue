<template>
    <div class="search-bar">
      <div class="search-input-wrapper">
        <span class="search-icon">🔍</span>
        <input
          :value="searchQuery"
          @input="$emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
          type="text"
          placeholder="Search folders... (min 2 characters)"
          class="search-input"
          @focus="handleFocus"
          @keydown.esc="handleEscape"
        />
        <button
          v-if="searchQuery"
          @click="handleClear"
          class="clear-btn"
          title="Clear search"
        >
          ✕
        </button>
        <span v-if="isSearching" class="searching-indicator">
          <span class="spinner-small"></span>
        </span>
      </div>
  
      <!-- Search Results Dropdown -->
      <div v-if="showResults" class="search-results" @click.stop>
        <!-- Loading State -->
        <div v-if="isSearching" class="results-loading">
          <span class="spinner-small"></span>
          <span>Searching...</span>
        </div>
  
        <!-- Error State -->
        <div v-else-if="error" class="results-error">
          <span>⚠️</span>
          <span>{{ error }}</span>
        </div>
  
        <!-- No Results -->
        <div v-else-if="searchResults.length === 0" class="results-empty">
          <span>📭</span>
          <span>No folders found for "{{ searchQuery }}"</span>
        </div>
  
        <!-- Results List -->
        <ul v-else class="results-list">
          <li
            v-for="folder in searchResults"
            :key="folder.id"
            @click="handleSelectResult(folder)"
            class="result-item"
          >
            <span class="result-icon">📁</span>
            <div class="result-content">
              <span class="result-name">{{ folder.name }}</span>
              <span class="result-path">{{ getPath(folder) }}</span>
            </div>
          </li>
        </ul>
  
        <!-- Footer -->
        <div v-if="!isSearching && searchResults.length > 0" class="results-footer">
          <span class="results-count">{{ searchResults.length }} folder{{ searchResults.length !== 1 ? 's' : '' }} found</span>
          <button @click="handleClose" class="close-results-btn">
            Close
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import type { FolderDto } from '../../types/Folder.types';
  
  interface Props {
    searchQuery: string;
    searchResults: FolderDto[];
    isSearching: boolean;
    showResults: boolean;
    error: string | null;
  }
  
  interface Emits {
    (e: 'update:searchQuery', value: string): void;
    (e: 'select', folder: FolderDto): void;
    (e: 'clear'): void;
    (e: 'close'): void;
  }
  
  const props = defineProps<Props>();
  const emit = defineEmits<Emits>();
  
  const handleFocus = () => {
    if (props.searchResults.length > 0) {
      // Results already exist, could show them
    }
  };
  
  const handleClear = () => {
    emit('clear');
  };
  
  const handleClose = () => {
    emit('close');
  };
  
  const handleEscape = () => {
    if (props.showResults) {
      handleClose();
    } else {
      handleClear();
    }
  };
  
  const handleSelectResult = (folder: FolderDto) => {
    emit('select', folder);
    handleClose();
  };
  
  const getPath = (folder: FolderDto): string => {
    return folder.parentId ? 'Subfolder' : 'Root level';
  };
  </script>
  
  <style scoped>
  .search-bar {
    position: relative;
    width: 100%;
    max-width: 400px;
  }
  
  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    background: white;
    border: 2px solid #e0e0e0;
    border-radius: 24px;
    padding: 8px 16px;
    transition: all 0.2s;
  }
  
  .search-input-wrapper:focus-within {
    border-color: #2196f3;
    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
  }
  
  .search-icon {
    font-size: 18px;
    margin-right: 8px;
    opacity: 0.6;
  }
  
  .search-input {
    flex: 1;
    border: none;
    outline: none;
    font-size: 14px;
    background: transparent;
    color: #333;
  }
  
  .search-input::placeholder {
    color: #999;
  }
  
  .clear-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #999;
    font-size: 16px;
    padding: 4px 8px;
    margin-left: 4px;
    border-radius: 50%;
    transition: all 0.2s;
  }
  
  .clear-btn:hover {
    background-color: #f0f0f0;
    color: #666;
  }
  
  .searching-indicator {
    margin-left: 8px;
  }
  
  .spinner-small {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid #f3f3f3;
    border-top: 2px solid #2196f3;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  /* Search Results Dropdown */
  .search-results {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    background: white;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    max-height: 400px;
    overflow-y: auto;
    z-index: 1000;
  }
  
  .results-loading,
  .results-error,
  .results-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px;
    color: #666;
    font-size: 14px;
  }
  
  .results-error {
    color: #d32f2f;
  }
  
  .results-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .result-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    cursor: pointer;
    transition: background-color 0.2s;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .result-item:last-child {
    border-bottom: none;
  }
  
  .result-item:hover {
    background-color: #f5f5f5;
  }
  
  .result-icon {
    font-size: 20px;
    flex-shrink: 0;
  }
  
  .result-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .result-name {
    font-size: 14px;
    font-weight: 500;
    color: #1976d2;
  }
  
  .result-path {
    font-size: 12px;
    color: #999;
  }
  
  .results-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-top: 1px solid #e0e0e0;
    background-color: #fafafa;
  }
  
  .results-count {
    font-size: 12px;
    color: #666;
  }
  
  .close-results-btn {
    background: none;
    border: 1px solid #ddd;
    padding: 4px 12px;
    border-radius: 4px;
    font-size: 12px;
    cursor: pointer;
    color: #666;
    transition: all 0.2s;
  }
  
  .close-results-btn:hover {
    background-color: #f0f0f0;
    border-color: #bbb;
  }
  </style>