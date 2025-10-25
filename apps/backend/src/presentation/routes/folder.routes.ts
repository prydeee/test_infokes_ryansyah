import { Elysia } from 'elysia';
import type { FolderController } from '../controllers/folder.controllers';

export const createFolderRoutes = (controller: FolderController) => {
  return new Elysia({ prefix: '/api/v1/folders' })

    .get('/', async () => {
      return controller.getFolderTree();
    })

    .get('/search', async ({ query }) => {
      return controller.searchFolders(query.q);
    })

    .get('/:id/subitems', async ({ params }) => {
      return controller.getFolderSubItems(params.id);
    });
};