import { eq } from 'drizzle-orm';
import type { IFolderRepository } from '../../domain/repositories/folder.repository.interface';
import type { FolderEntity, FileEntity } from '../../domain/entities/folder.entity';
import { db } from '../config/database.config';
import { folders, files } from '../database/schema';
import { DatabaseError } from '../../domain/errors';

export class FolderRepository implements IFolderRepository {
  async findAll(): Promise<FolderEntity[]> {
    try {
      const result = await db.query.folders.findMany({
        columns: {
          id: true,
          name: true,
          parentId: true,
        },
        orderBy: (folders, { asc }) => [asc(folders.name)],
      });
      
      return result;
    } catch (error) {
      throw new DatabaseError('Failed to fetch all folders', error);
    }
  }

  async findById(id: number): Promise<FolderEntity | null> {
    try {
      const result = await db.query.folders.findFirst({
        where: eq(folders.id, id),
        columns: {
          id: true,
          name: true,
          parentId: true,
        },
      });
      
      return result || null;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch folder with ID ${id}`, error);
    }
  }

  async findSubfolders(parentId: number): Promise<FolderEntity[]> {
    try {
      const result = await db.query.folders.findMany({
        where: eq(folders.parentId, parentId),
        columns: {
          id: true,
          name: true,
          parentId: true,
        },
        orderBy: (folders, { asc }) => [asc(folders.name)],
      });
      
      return result;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch subfolders for folder ${parentId}`, error);
    }
  }

  async findFilesByFolderId(folderId: number): Promise<FileEntity[]> {
    try {
      const result = await db.query.files.findMany({
        where: eq(files.folderId, folderId),
        columns: {
          id: true,
          name: true,
          folderId: true,
        },
        orderBy: (files, { asc }) => [asc(files.name)],
      });
      
      return result;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch files for folder ${folderId}`, error);
    }
  }

  async create(name: string, parentId: number | null): Promise<FolderEntity> {
    try {
      const [newFolder] = await db
        .insert(folders)
        .values({ name, parentId })
        .returning({
          id: folders.id,
          name: folders.name,
          parentId: folders.parentId,
        });

      if (!newFolder) {
        throw new Error('Failed to create folder');
      }

      return newFolder;
    } catch (error) {
      throw new DatabaseError('Failed to create folder', error);
    }
  }

  async exists(id: number): Promise<boolean> {
    try {
      const folder = await db.query.folders.findFirst({
        where: eq(folders.id, id),
        columns: { id: true },
      });
      
      return folder !== undefined;
    } catch (error) {
      throw new DatabaseError(`Failed to check folder existence for ID ${id}`, error);
    }
  }
}