import { ref } from 'vue';
import type { FolderTreeDto } from '../types/Folder.types';

export function useFolderTree() {
  const openFolders = ref<Set<number>>(new Set());

  const toggleFolder = (folderId: number) => {
    if (openFolders.value.has(folderId)) {
      openFolders.value.delete(folderId);
    } else {
      openFolders.value.add(folderId);
    }
    // Trigger reactivity
    openFolders.value = new Set(openFolders.value);
  };

  const isFolderOpen = (folderId: number): boolean => {
    return openFolders.value.has(folderId);
  };

  const openFolder = (folderId: number) => {
    openFolders.value.add(folderId);
    openFolders.value = new Set(openFolders.value);
  };

  const closeFolder = (folderId: number) => {
    openFolders.value.delete(folderId);
    openFolders.value = new Set(openFolders.value);
  };

  const expandAll = (folders: FolderTreeDto[]) => {
    const addAllIds = (items: FolderTreeDto[]) => {
      items.forEach(folder => {
        openFolders.value.add(folder.id);
        if (folder.children.length > 0) {
          addAllIds(folder.children);
        }
      });
    };
    
    addAllIds(folders);
    openFolders.value = new Set(openFolders.value);
  };

  const collapseAll = () => {
    openFolders.value.clear();
    openFolders.value = new Set(openFolders.value);
  };

  return {
    openFolders,
    toggleFolder,
    isFolderOpen,
    openFolder,
    closeFolder,
    expandAll,
    collapseAll,
  };
}