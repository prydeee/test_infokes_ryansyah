import type { FolderService } from '../../application/services/folder.service';
import { DtoMapper, type FolderTreeDto, type FolderSubItemsDto } from '../../application/dtos/folder.dto';
import { DomainError } from '../../domain/errors';

export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  async getFolderTree() {
    try {
      const tree = await this.folderService.getFolderTree();
      
      const treeDto: FolderTreeDto[] = this.mapTreeToDto(tree);
      
      return DtoMapper.toApiResponse(treeDto);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getFolderSubItems(folderId: string) {
    try {
      const id = this.parseAndValidateFolderId(folderId);
      
      const { subfolders, files } = await this.folderService.getFolderSubItems(id);
      
      const dto: FolderSubItemsDto = {
        subfolders: subfolders.map(DtoMapper.toSubFolderDto),
        files: files.map(DtoMapper.toFileDto),
      };
      
      return DtoMapper.toApiResponse(dto);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async searchFolders(query: string | undefined) {
    try {
      if (!query || query.trim().length === 0) {
        return DtoMapper.toApiError('INVALID_QUERY', 'Search query is required');
      }

      if (query.trim().length < 2) {
        return DtoMapper.toApiError('INVALID_QUERY', 'Search query must be at least 2 characters');
      }

      const results = await this.folderService.searchFolders(query.trim());
      
      const resultsDto = results.map(DtoMapper.toFolderDto);
      
      return DtoMapper.toApiResponse(resultsDto);
    } catch (error) {
      return this.handleError(error);
    }
  }

  private mapTreeToDto(nodes: Array<{
    id: number;
    name: string;
    parentId: number | null;
    children: any[];
  }>): FolderTreeDto[] {
    return nodes.map(node => ({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      children: this.mapTreeToDto(node.children),
    }));
  }

  private parseAndValidateFolderId(folderId: string): number {
    const id = parseInt(folderId, 10);
    
    if (isNaN(id)) {
      throw new DomainError('Invalid folder ID format', 'INVALID_FOLDER_ID', 400);
    }
    
    if (id < 1) {
      throw new DomainError('Folder ID must be positive', 'INVALID_FOLDER_ID', 400);
    }
    
    return id;
  }

  private handleError(error: unknown) {
    console.error('Controller error:', error);

    if (error instanceof DomainError) {
      return {
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
        timestamp: new Date().toISOString(),
      };
    }

    return DtoMapper.toApiError(
      'INTERNAL_ERROR',
      'An unexpected error occurred'
    );
  }
}