export interface FolderDto {
    id: number;
    name: string;
    parentId: number | null;
  }
  
  export interface FolderTreeDto extends FolderDto {
    children: FolderTreeDto[];
  }
  
  export interface FileDto {
    id: number;
    name: string;
    type: 'file';
  }
  
  export interface SubFolderDto {
    id: number;
    name: string;
    type: 'folder';
  }
  
  export interface FolderSubItemsDto {
    subfolders: SubFolderDto[];
    files: FileDto[];
  }
  
  export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
      code: string;
      message: string;
    };
    timestamp: string;
  }
  
  export class DtoMapper {
    static toFolderDto(entity: { id: number; name: string; parentId: number | null }): FolderDto {
      return {
        id: entity.id,
        name: entity.name,
        parentId: entity.parentId,
      };
    }
  
    static toFileDto(entity: { id: number; name: string; folderId: number }): FileDto {
      return {
        id: entity.id,
        name: entity.name,
        type: 'file',
      };
    }
  
    static toSubFolderDto(entity: { id: number; name: string; parentId: number | null }): SubFolderDto {
      return {
        id: entity.id,
        name: entity.name,
        type: 'folder',
      };
    }
  
    static toApiResponse<T>(data: T): ApiResponse<T> {
      return {
        success: true,
        data,
        timestamp: new Date().toISOString(),
      };
    }
  
    static toApiError(code: string, message: string): ApiResponse<never> {
      return {
        success: false,
        error: { code, message },
        timestamp: new Date().toISOString(),
      };
    }
  }