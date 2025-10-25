import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { FolderRepository } from './infrastructure/repositories/folder.repository';
import { FolderService } from './application/services/folder.service';
import { FolderController } from './presentation/controllers/folder.controllers';
import { createFolderRoutes } from './presentation/routes/folder.routes';
import { dbConfig } from './infrastructure/config/database.config';

function createApp() {
  const folderRepository = new FolderRepository();
  const folderService = new FolderService(folderRepository);
  const folderController = new FolderController(folderService);

  return new Elysia()
    .use(cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      credentials: true,
    }))

    .get('/health', async () => {
      const dbHealthy = await dbConfig.healthCheck();
      return {
        status: dbHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        database: dbHealthy ? 'connected' : 'disconnected',
      };
    })

    .use(createFolderRoutes(folderController))

    .onError(({ code, error, set }) => {
      console.error(`[${code}] Error:`, error);

      if (code === 'NOT_FOUND') {
        set.status = 404;
        return {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Endpoint not found',
          },
          timestamp: new Date().toISOString(),
        };
      }

      set.status = 500;
      return {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
        },
        timestamp: new Date().toISOString(),
      };
    });
}

const app = createApp();

app.listen(Number(process.env.PORT) || 3000);

console.log('🚀 Server started successfully');
console.log(`📡 API: http://${app.server?.hostname}:${app.server?.port}`);
console.log(`💚 Health: http://${app.server?.hostname}:${app.server?.port}/health`);
console.log(`📁 Folders API: http://${app.server?.hostname}:${app.server?.port}/api/v1/folders`);

process.on('SIGINT', async () => {
  console.log('\n⚠️  Received SIGINT, shutting down gracefully...');
  await dbConfig.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n⚠️  Received SIGTERM, shutting down gracefully...');
  await dbConfig.close();
  process.exit(0);
});

export default app;