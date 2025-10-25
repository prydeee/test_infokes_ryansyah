import { ref, watch } from 'vue';
import { FolderApi } from '../api/folder.api';
import type { FolderDto } from '../types/Folder.types';

export function useSearch() {
  const searchQuery = ref('');
  const searchResults = ref<FolderDto[]>([]);
  const isSearching = ref(false);
  const showResults = ref(false);
  const error = ref<string | null>(null);

  // Debounce timeout
  let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

  // Watch search query dengan debounce
  watch(searchQuery, (newQuery) => {
    // Clear previous timeout
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    // Reset if query too short
    if (!newQuery || newQuery.trim().length < 2) {
      searchResults.value = [];
      showResults.value = false;
      error.value = null;
      return;
    }

    // Debounce search (300ms)
    debounceTimeout = setTimeout(() => {
      performSearch(newQuery.trim());
    }, 300);
  });

  const performSearch = async (query: string) => {
    isSearching.value = true;
    error.value = null;
    showResults.value = true;

    try {
      searchResults.value = await FolderApi.searchFolders(query);
    } catch (err) {
      error.value = 'Failed to search folders';
      console.error('Search error:', err);
      searchResults.value = [];
    } finally {
      isSearching.value = false;
    }
  };

  const clearSearch = () => {
    searchQuery.value = '';
    searchResults.value = [];
    showResults.value = false;
    error.value = null;
  };

  const closeResults = () => {
    showResults.value = false;
  };

  return {
    searchQuery,
    searchResults,
    isSearching,
    showResults,
    error,
    clearSearch,
    closeResults,
  };
}