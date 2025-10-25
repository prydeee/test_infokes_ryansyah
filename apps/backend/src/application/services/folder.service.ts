import type { IFolderRepository } from '../../domain/repositories/folder.repository.interface';
import type { FolderTreeNode, FolderWithSubItems } from '../../domain/entities/folder.entity';
import { FolderNotFoundError, InvalidFolderIdError } from '../../domain/errors';

export class FolderService {
  constructor(private readonly folderRepository: IFolderRepository) {}

  async getFolderTree(): Promise<FolderTreeNode[]> {
    const allFolders = await this.folderRepository.findAll();
    
    if (allFolders.length === 0) {
      return [];
    }

    const folderMap = new Map<number, FolderTreeNode>();
    
    for (const folder of allFolders) {
      folderMap.set(folder.id, {
        ...folder,
        children: [],
      });
    }

    const rootNodes: FolderTreeNode[] = [];

    for (const folder of allFolders) {
      const node = folderMap.get(folder.id);
      if (!node) continue;

      if (folder.parentId === null) {
        rootNodes.push(node);
      } else {
        const parent = folderMap.get(folder.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          rootNodes.push(node);
        }
      }
    }

    return rootNodes;
  }

  async getFolderSubItems(folderId: number): Promise<FolderWithSubItems> {
    if (!Number.isInteger(folderId) || folderId < 1) {
      throw new InvalidFolderIdError('Folder ID must be a positive integer');
    }

    const folderExists = await this.folderRepository.exists(folderId);
    if (!folderExists) {
      throw new FolderNotFoundError(folderId);
    }

    const [subfolders, files] = await Promise.all([
      this.folderRepository.findSubfolders(folderId),
      this.folderRepository.findFilesByFolderId(folderId),
    ]);

    return { subfolders, files };
  }

  async getFolderById(folderId: number): Promise<FolderTreeNode> {
    if (!Number.isInteger(folderId) || folderId < 1) {
      throw new InvalidFolderIdError('Folder ID must be a positive integer');
    }

    const folder = await this.folderRepository.findById(folderId);
    
    if (!folder) {
      throw new FolderNotFoundError(folderId);
    }

    return {
      ...folder,
      children: [],
    };
  }

  async searchFolders(query: string): Promise<FolderTreeNode[]> {
    const allFolders = await this.folderRepository.findAll();
    
    const matchedFolders = allFolders
      .filter(folder => 
        folder.name.toLowerCase().includes(query.toLowerCase())
      )
      .map(folder => ({
        ...folder,
        children: [],
      }));

    return matchedFolders;
  }
}