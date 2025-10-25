<template>
  <div class="item-list">
    <!-- Empty state -->
    <div v-if="items.length === 0" class="empty-state">
      <p class="empty-icon">📭</p>
      <p class="empty-text">{{ emptyMessage }}</p>
    </div>

    <!-- Items list -->
    <div v-else class="items-container">
      <!-- Subfolders Section -->
      <div v-if="subfolders.length > 0" class="items-section">
        <h3 class="section-title">Folders ({{ subfolders.length }})</h3>
        <ul class="items">
          <li
            v-for="item in subfolders"
            :key="`folder-${item.id}`"
            class="item item-folder"
          >
            <span class="item-icon">📁</span>
            <span class="item-name">{{ item.name }}</span>
          </li>
        </ul>
      </div>

      <!-- Files Section -->
      <div v-if="files.length > 0" class="items-section">
        <h3 class="section-title">Files ({{ files.length }})</h3>
        <ul class="items">
          <li
            v-for="item in files"
            :key="`file-${item.id}`"
            class="item item-file"
          >
            <span class="item-icon">📄</span>
            <span class="item-name">{{ item.name }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { DisplayItem } from '../../types/Folder.types';

interface Props {
  items: DisplayItem[];
  emptyMessage?: string;
}

const props = withDefaults(defineProps<Props>(), {
  emptyMessage: 'No items to display',
});

// Separate folders and files
const subfolders = computed(() => 
  props.items.filter(item => item.type === 'folder')
);

const files = computed(() => 
  props.items.filter(item => item.type === 'file')
);
</script>

<style scoped>
.item-list {
  width: 100%;
  height: 100%;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #999;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  margin: 0;
  color: #666;
}

.items-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.items-section {
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 16px;
}

.items-section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 12px 0;
  padding: 0 16px;
}

.items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-radius: 4px;
  transition: all 0.2s;
  cursor: pointer;
}

.item:hover {
  background-color: #f5f5f5;
}

.item-icon {
  font-size: 24px;
  flex-shrink: 0;
  width: 32px;
  text-align: center;
}

.item-name {
  flex: 1;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-folder .item-name {
  color: #1976d2;
  font-weight: 500;
}

.item-folder:hover {
  background-color: #e3f2fd;
}

.item-file .item-name {
  color: #555;
}

.item-file:hover {
  background-color: #f0f0f0;
}
</style>