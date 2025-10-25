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
  
  export type ItemType = 'folder' | 'file';
  
  export interface DisplayItem {
    id: number;
    name: string;
    type: ItemType;
    icon: string;
  }