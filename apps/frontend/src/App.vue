<style scoped>
* {
  box-sizing: border-box;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #fafafa;
}

/* Header */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 24px;
  background-color: white;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 8px 16px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #e0e0e0;
  border-color: #bbb;
}

/* Main Content */
.app-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* Panels */
.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  background-color: white;
  overflow: hidden;
}

.left-panel {
  width: 40%;
  border-right: 1px solid #e0e0e0;
}

.right-panel {
  flex: 1;
  position: relative;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 2px solid #2196f3;
  background-color: #fafafa;
}

.panel-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.item-count {
  font-size: 12px;
  color: #666;
  background-color: #e3f2fd;
  padding: 4px 12px;
  border-radius: 12px;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  position: relative;
}

/* Empty State */
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
  font-size: 14px;
}

/* Scrollbar styling */
.panel-content::-webkit-scrollbar {
  width: 8px;
}

.panel-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.panel-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.panel-content::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style><template>
  <div class="app">
    <!-- Header -->
    <header class="app-header">
      <h1>📁 Windows Explorer</h1>
      
      <!-- Search Bar -->
      <SearchBar
        :search-query="searchQuery"
        :search-results="searchResults"
        :is-searching="isSearching"
        :show-results="showResults"
        :error="searchError"
        @update:search-query="searchQuery = $event"
        @select="handleSearchSelect"
        @clear="clearSearch"
        @close="closeResults"
      />

      <div class="header-actions">
        <button @click="handleExpandAll" class="action-btn" title="Expand All">
          ⊞ Expand All
        </button>
        <button @click="handleCollapseAll" class="action-btn" title="Collapse All">
          ⊟ Collapse All
        </button>
        <button @click="handleRefresh" class="action-btn" title="Refresh">
          🔄 Refresh
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="app-content">
      <!-- Left Panel: Folder Tree -->
      <aside class="left-panel">
        <div class="panel-header">
          <h2>Folder Structure</h2>
        </div>

        <div class="panel-content">
          <!-- Error State -->
          <ErrorAlert
            v-if="error"
            :message="error"
            @dismiss="error = null"
          />

          <!-- Loading State -->
          <LoadingSpinner
            v-if="isLoading && folderTree.length === 0"
            message="Loading folders..."
          />

          <!-- Folder Tree -->
          <FolderTree
            v-else-if="folderTree.length > 0"
            :folders="folderTree"
            :selected-folder="selectedFolder"
            @select="selectFolder"
            @toggle="toggleFolder"
          />

          <!-- Empty State -->
          <div v-else class="empty-state">
            <p>No folders available</p>
          </div>
        </div>
      </aside>

      <!-- Right Panel: Contents -->
      <section class="right-panel">
        <div class="panel-header">
          <h2>
            {{ selectedFolder ? `Contents of ${selectedFolder.name}` : 'No folder selected' }}
          </h2>
          <span v-if="selectedFolder && hasItems" class="item-count">
            {{ displayItems.length }} item{{ displayItems.length !== 1 ? 's' : '' }}
          </span>
        </div>

        <div class="panel-content">
          <!-- No Selection State -->
          <div v-if="!selectedFolder" class="empty-state">
            <p class="empty-icon">📂</p>
            <p class="empty-text">Select a folder from the left panel to view its contents</p>
          </div>

          <!-- Loading State -->
          <LoadingSpinner
            v-else-if="isLoading"
            message="Loading contents..."
            :overlay="true"
          />

          <!-- Items List -->
          <ItemList
            v-else
            :items="displayItems"
            :empty-message="'This folder is empty'"
          />
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, provide } from 'vue';
import { useFolders } from './composables/UseFolder';
import { useFolderTree } from './composables/UseFolderTree';
import { useSearch } from './composables/UseSearch';
import FolderTree from './components/folder/FolderTree.vue';
import ItemList from './components/folder/ItemList.vue';
import LoadingSpinner from './components/common/LoadingSpinner.vue';
import ErrorAlert from './components/common/ErrorAlert.vue';
import SearchBar from './components/common/SearchBar.vue';
import type { FolderDto } from './types/Folder.types';

// Folder management composable
const {
  folderTree,
  selectedFolder,
  isLoading,
  error,
  displayItems,
  hasItems,
  loadFolderTree,
  selectFolder,
} = useFolders();

// Folder tree UI state composable
const {
  openFolders,
  toggleFolder,
  expandAll,
  collapseAll,
} = useFolderTree();

// Search composable
const {
  searchQuery,
  searchResults,
  isSearching,
  showResults,
  error: searchError,
  clearSearch,
  closeResults,
} = useSearch();

// Provide openFolders untuk child components
provide('openFolders', openFolders);

// Lifecycle
onMounted(async () => {
  await loadFolderTree();
});

// Actions
const handleExpandAll = () => {
  expandAll(folderTree.value);
};

const handleCollapseAll = () => {
  collapseAll();
};

const handleRefresh = async () => {
  await loadFolderTree();
};

// Search actions
const handleSearchSelect = async (folder: FolderDto) => {
  // Cast FolderDto to FolderTreeDto (since they have compatible structure)
  const folderToSelect = {
    ...folder,
    children: [],
  };
  
  await selectFolder(folderToSelect);
};
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #fafafa;
}

/* Header */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 24px;
  background-color: white;
  border-bottom: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

.action-btn {
  padding: 8px 16px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
  white-space: nowrap;
}

.action-btn:hover {
  background-color: #e0e0e0;
  border-color: #bbb;
}

/* Main Content */
.app-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* Panels */
.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  background-color: white;
  overflow: hidden;
}

.left-panel {
  width: 40%;
  border-right: 1px solid #e0e0e0;
}

.right-panel {
  flex: 1;
  position: relative;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 2px solid #2196f3;
  background-color: #fafafa;
}

.panel-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.item-count {
  font-size: 12px;
  color: #666;
  background-color: #e3f2fd;
  padding: 4px 12px;
  border-radius: 12px;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  position: relative;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
  font-size: 14px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-text {
  margin: 0;
  color: #666;
}

/* Scrollbar styling */
.panel-content::-webkit-scrollbar {
  width: 8px;
}

.panel-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.panel-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.panel-content::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
  error,
  displayItems,
  hasItems,
  loadFolderTree,
  selectFolder,
} = useFolders();

// Folder tree UI state composable
const {
  openFolders,
  toggleFolder,
  expandAll,
  collapseAll,
} = useFolderTree();

// Search composable
const {
  searchQuery,
  searchResults,
  isSearching,
  showResults,
  error: searchError,
  clearSearch,
  closeResults,
} = useSearch();

// Provide openFolders untuk child components
provide('openFolders', openFolders);

// Lifecycle
onMounted(async () => {
  await loadFolderTree();
});

// Actions
const handleExpandAll = () => {
  expandAll(folderTree.value);
};

const handleCollapseAll = () => {
  collapseAll();
};

const handleRefresh = async () => {
  await loadFolderTree();
};

// Search actions
const handleSearchSelect = async (folder: any) => {
  // Find folder in tree dan select
  await selectFolder(folder);
  
};