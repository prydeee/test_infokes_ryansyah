export interface FolderEntity {
    id: number;
    name: string;
    parentId: number | null;
  }
  
  export interface FolderTreeNode extends FolderEntity {
    children: FolderTreeNode[];
  }
  
  export interface FileEntity {
    id: number;
    name: string;
    folderId: number;
  }
  
  export interface FolderWithSubItems {
    subfolders: FolderEntity[];
    files: FileEntity[];
  }