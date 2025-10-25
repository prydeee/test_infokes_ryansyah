import { apiClient } from './client';
import type { 
  FolderTreeDto, 
  FolderSubItemsDto, 
  FolderDto,
  ApiResponse 
} from '../types/Folder.types';

export class FolderApi {
  static async getFolderTree(): Promise<FolderTreeDto[]> {
    try {
      const response = await apiClient.get<FolderTreeDto[]>('/folders');
      
      if (!response.success || !response.data) {
        throw new Error('Failed to fetch folder tree');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching folder tree:', error);
      throw error;
    }
  }


  static async getFolderSubItems(folderId: number): Promise<FolderSubItemsDto> {
    try {
      const response = await apiClient.get<FolderSubItemsDto>(
        `/folders/${folderId}/subitems`
      );
      
      if (!response.success || !response.data) {
        throw new Error(`Failed to fetch sub-items for folder ${folderId}`);
      }
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching sub-items for folder ${folderId}:`, error);
      throw error;
    }
  }


  static async searchFolders(query: string): Promise<FolderDto[]> {
    try {
      if (!query || query.trim().length < 2) {
        return [];
      }

      const response = await apiClient.get<FolderDto[]>('/folders/search', {
        q: query.trim(),
      });
      
      if (!response.success || !response.data) {
        return [];
      }
      
      return response.data;
    } catch (error) {
      console.error('Error searching folders:', error);
      return [];
    }
  }


  static async healthCheck(): Promise<boolean> {
    try {
      const response = await apiClient.get<{ status: string; database: string }>(
        '/health'
      );
      
      return response.data?.status === 'healthy';
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}