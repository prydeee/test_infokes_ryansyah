import type { FolderEntity, FileEntity } from '../entities/folder.entity';

export interface IFolderRepository {

  findAll(): Promise<FolderEntity[]>;

  findById(id: number): Promise<FolderEntity | null>;

  findSubfolders(parentId: number): Promise<FolderEntity[]>;

  findFilesByFolderId(folderId: number): Promise<FileEntity[]>;

  create(name: string, parentId: number | null): Promise<FolderEntity>;

  exists(id: number): Promise<boolean>;
}