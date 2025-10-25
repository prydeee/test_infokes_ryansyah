import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { FolderService } from '../../application/services/folder.service';
import type { IFolderRepository } from '../../domain/repositories/folder.repository.interface';
import { FolderNotFoundError, InvalidFolderIdError } from '../../domain/errors';

describe('FolderService', () => {
  let service: FolderService;
  let mockRepository: IFolderRepository;

  beforeEach(() => {
    // Create mock repository
    mockRepository = {
      findAll: mock(async () => []),
      findById: mock(async () => null),
      findSubfolders: mock(async () => []),
      findFilesByFolderId: mock(async () => []),
      create: mock(async () => ({ id: 1, name: 'Test', parentId: null })),
      exists: mock(async () => false),
    };

    service = new FolderService(mockRepository);
  });

  describe('getFolderTree', () => {
    it('should return empty array when no folders exist', async () => {
      mockRepository.findAll = mock(async () => []);

      const result = await service.getFolderTree();

      expect(result).toEqual([]);
    });

    it('should build correct tree structure with single root', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Root', parentId: null },
        { id: 2, name: 'Child1', parentId: 1 },
        { id: 3, name: 'Child2', parentId: 1 },
      ]);

      const result = await service.getFolderTree();

      expect(result).toHaveLength(1);
      expect(result[0]?.name).toBe('Root');
      expect(result[0]?.children).toHaveLength(2);
    });

    it('should build correct tree with multiple root nodes', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Root1', parentId: null },
        { id: 2, name: 'Root2', parentId: null },
        { id: 3, name: 'Child', parentId: 1 },
      ]);

      const result = await service.getFolderTree();

      expect(result).toHaveLength(2);
    });

    it('should handle nested folders correctly', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Root', parentId: null },
        { id: 2, name: 'Level1', parentId: 1 },
        { id: 3, name: 'Level2', parentId: 2 },
        { id: 4, name: 'Level3', parentId: 3 },
      ]);

      const result = await service.getFolderTree();

      expect(result).toHaveLength(1);
      expect(result[0]?.children[0]?.children[0]?.children).toHaveLength(1);
    });

    it('should handle orphaned folders (parent does not exist)', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Root', parentId: null },
        { id: 2, name: 'Orphan', parentId: 999 }, // Parent tidak ada
      ]);

      const result = await service.getFolderTree();

      // Orphaned folder should be treated as root
      expect(result).toHaveLength(2);
    });
  });

  describe('getFolderSubItems', () => {
    it('should throw InvalidFolderIdError for invalid ID', async () => {
      await expect(service.getFolderSubItems(0)).rejects.toThrow(InvalidFolderIdError);
      await expect(service.getFolderSubItems(-1)).rejects.toThrow(InvalidFolderIdError);
      await expect(service.getFolderSubItems(1.5)).rejects.toThrow(InvalidFolderIdError);
    });

    it('should throw FolderNotFoundError when folder does not exist', async () => {
      mockRepository.exists = mock(async () => false);

      await expect(service.getFolderSubItems(999)).rejects.toThrow(FolderNotFoundError);
    });

    it('should return subfolders and files for valid folder', async () => {
      mockRepository.exists = mock(async () => true);
      mockRepository.findSubfolders = mock(async () => [
        { id: 2, name: 'Subfolder1', parentId: 1 },
      ]);
      mockRepository.findFilesByFolderId = mock(async () => [
        { id: 1, name: 'file.txt', folderId: 1 },
      ]);

      const result = await service.getFolderSubItems(1);

      expect(result.subfolders).toHaveLength(1);
      expect(result.files).toHaveLength(1);
    });

    it('should return empty arrays when folder has no items', async () => {
      mockRepository.exists = mock(async () => true);
      mockRepository.findSubfolders = mock(async () => []);
      mockRepository.findFilesByFolderId = mock(async () => []);

      const result = await service.getFolderSubItems(1);

      expect(result.subfolders).toEqual([]);
      expect(result.files).toEqual([]);
    });
  });

  describe('searchFolders', () => {
    it('should return folders matching search query', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Documents', parentId: null },
        { id: 2, name: 'Pictures', parentId: null },
        { id: 3, name: 'Work Documents', parentId: 1 },
      ]);

      const result = await service.searchFolders('doc');

      expect(result).toHaveLength(2);
      expect(result.some(f => f.name === 'Documents')).toBe(true);
      expect(result.some(f => f.name === 'Work Documents')).toBe(true);
    });

    it('should be case-insensitive', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'MyFolder', parentId: null },
      ]);

      const result = await service.searchFolders('myfolder');

      expect(result).toHaveLength(1);
    });

    it('should return empty array when no matches found', async () => {
      mockRepository.findAll = mock(async () => [
        { id: 1, name: 'Documents', parentId: null },
      ]);

      const result = await service.searchFolders('xyz');

      expect(result).toEqual([]);
    });
  });
});