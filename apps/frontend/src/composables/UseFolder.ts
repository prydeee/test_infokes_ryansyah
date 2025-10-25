import { ref, computed } from 'vue';
import { FolderApi } from '../api/folder.api';
import type { FolderTreeDto, FolderSubItemsDto, DisplayItem } from '../types/Folder.types';

export function useFolders() {
  // State
  const folderTree = ref<FolderTreeDto[]>([]);
  const selectedFolder = ref<FolderTreeDto | null>(null);
  const subItems = ref<FolderSubItemsDto>({ subfolders: [], files: [] });
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Computed
  const displayItems = computed<DisplayItem[]>(() => {
    const items: DisplayItem[] = [];
    
    // Add subfolders
    subItems.value.subfolders.forEach(folder => {
      items.push({
        id: folder.id,
        name: folder.name,
        type: 'folder',
        icon: '📁',
      });
    });
    
    // Add files
    subItems.value.files.forEach(file => {
      items.push({
        id: file.id,
        name: file.name,
        type: 'file',
        icon: '📄',
      });
    });
    
    return items;
  });

  const hasItems = computed(() => displayItems.value.length > 0);

  // Actions
  const loadFolderTree = async () => {
    isLoading.value = true;
    error.value = null;
    
    try {
      folderTree.value = await FolderApi.getFolderTree();
    } catch (err) {
      error.value = 'Failed to load folder structure';
      console.error(err);
    } finally {
      isLoading.value = false;
    }
  };

  const selectFolder = async (folder: FolderTreeDto) => {
    selectedFolder.value = folder;
    isLoading.value = true;
    error.value = null;
    
    try {
      subItems.value = await FolderApi.getFolderSubItems(folder.id);
    } catch (err) {
      error.value = 'Failed to load folder contents';
      console.error(err);
      // Reset ke empty
      subItems.value = { subfolders: [], files: [] };
    } finally {
      isLoading.value = false;
    }
  };

  const clearSelection = () => {
    selectedFolder.value = null;
    subItems.value = { subfolders: [], files: [] };
  };

  return {
    // State
    folderTree,
    selectedFolder,
    subItems,
    isLoading,
    error,
    
    // Computed
    displayItems,
    hasItems,
    
    // Actions
    loadFolderTree,
    selectFolder,
    clearSelection,
  };
}