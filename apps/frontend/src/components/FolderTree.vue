<template>
    <ul>
      <li v-for="folder in folders" :key="folder.id">
        <span @click="toggleOpen(folder)" class="toggle">
          {{ isOpen(folder) ? '▼' : '▶' }}
        </span>
        <span @click="$emit('select', folder)" class="folder-name">
          {{ folder.name }}
        </span>
        <FolderTree 
          v-if="isOpen(folder) && folder.children.length > 0" 
          :folders="folder.children" 
          @select="$emit('select', $event)" 
        />
      </li>
    </ul>
  </template>
  
  <script setup lang="ts">
  import { ref } from 'vue';
  
  interface Folder {
    id: number;
    name: string;
    children: Folder[];
  }
  
  const props = defineProps<{
    folders: Folder[];
  }>();
  
  defineEmits<{
    (e: 'select', folder: Folder): void;
  }>();
  
  const openFolders = ref<Set<number>>(new Set());
  
  const toggleOpen = (folder: Folder) => {
    if (openFolders.value.has(folder.id)) {
      openFolders.value.delete(folder.id);
    } else {
      openFolders.value.add(folder.id);
    }
  };
  
  const isOpen = (folder: Folder) => openFolders.value.has(folder.id);
  </script>
  
  <style scoped>
  ul {
    list-style: none;
    padding-left: 20px;
  }
  .toggle {
    cursor: pointer;
    margin-right: 5px;
    font-weight: bold;
  }
  .folder-name {
    cursor: pointer;
    color: blue;
  }
  .folder-name:hover {
    text-decoration: underline;
  }
  </style>