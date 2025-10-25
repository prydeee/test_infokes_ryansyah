export class DomainError extends Error {
    constructor(
      message: string,
      public readonly code: string,
      public readonly statusCode: number = 500
    ) {
      super(message);
      this.name = this.constructor.name;
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  export class FolderNotFoundError extends DomainError {
    constructor(folderId: number) {
      super(`Folder with ID ${folderId} not found`, 'FOLDER_NOT_FOUND', 404);
    }
  }
  
  export class InvalidFolderIdError extends DomainError {
    constructor(message: string = 'Invalid folder ID provided') {
      super(message, 'INVALID_FOLDER_ID', 400);
    }
  }
  
  export class DatabaseError extends DomainError {
    constructor(message: string, originalError?: unknown) {
      super(message, 'DATABASE_ERROR', 500);
      if (originalError instanceof Error) {
        this.stack = originalError.stack;
      }
    }
  }