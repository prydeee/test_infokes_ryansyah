<template>
    <ul class="folder-tree">
      <li v-for="folder in folders" :key="folder.id" class="folder-item">
        <div class="folder-row">
          <button
            v-if="folder.children.length > 0"
            @click="handleToggle(folder.id)"
            class="toggle-btn"
            :aria-label="isFolderOpen(folder.id) ? 'Collapse folder' : 'Expand folder'"
          >
            {{ isFolderOpen(folder.id) ? '▼' : '▶' }}
          </button>
          <span v-else class="toggle-spacer"></span>
  
          <!-- Folder name -->
          <button
            @click="handleSelect(folder)"
            class="folder-name"
            :class="{ 'selected': isSelected(folder) }"
          >
            📁 {{ folder.name }}
          </button>
        </div>
  
        <!-- Recursive children -->
        <FolderTree
          v-if="isFolderOpen(folder.id) && folder.children.length > 0"
          :folders="folder.children"
          :selected-folder="selectedFolder"
          @select="handleSelect"
          @toggle="handleToggle"
        />
      </li>
    </ul>
  </template>
  
  <script setup lang="ts">
  import { inject, type Ref } from 'vue';
  import type { FolderTreeDto } from '../../types/Folder.types';
  
  interface Props {
    folders: FolderTreeDto[];
    selectedFolder?: FolderTreeDto | null;
  }
  
  interface Emits {
    (e: 'select', folder: FolderTreeDto): void;
    (e: 'toggle', folderId: number): void;
  }
  
  const props = withDefaults(defineProps<Props>(), {
    selectedFolder: null,
  });
  
  const emit = defineEmits<Emits>();
  
  const openFolders = inject<Ref<Set<number>>>('openFolders');
  
  const isFolderOpen = (folderId: number): boolean => {
    return openFolders?.value.has(folderId) || false;
  };
  
  const isSelected = (folder: FolderTreeDto): boolean => {
    return props.selectedFolder?.id === folder.id;
  };
  
  const handleToggle = (folderId: number) => {
    emit('toggle', folderId);
  };
  
  const handleSelect = (folder: FolderTreeDto) => {
    emit('select', folder);
  };
  </script>
  
  <style scoped>
  .folder-tree {
    list-style: none;
    padding-left: 0;
    margin: 0;
  }
  
  .folder-item {
    margin: 0;
  }
  
  .folder-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 0;
  }
  
  .toggle-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 8px;
    font-size: 12px;
    font-weight: bold;
    color: #666;
    transition: color 0.2s;
    min-width: 24px;
  }
  
  .toggle-btn:hover {
    color: #333;
  }
  
  .toggle-spacer {
    display: inline-block;
    min-width: 24px;
  }
  
  .folder-name {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px 12px;
    color: #0066cc;
    font-size: 14px;
    text-align: left;
    flex: 1;
    border-radius: 4px;
    transition: all 0.2s;
  }
  
  .folder-name:hover {
    background-color: #e3f2fd;
  }
  
  .folder-name.selected {
    background-color: #2196f3;
    color: white;
    font-weight: 500;
  }
  
  /* Nested tree indentation */
  .folder-tree .folder-tree {
    padding-left: 20px;
    border-left: 1px solid #e0e0e0;
    margin-left: 12px;
  }
  </style>