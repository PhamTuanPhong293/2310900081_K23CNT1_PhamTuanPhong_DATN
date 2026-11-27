import {
  createCatalogAuthor,
  createCatalogCategory,
  deleteCatalogAuthor,
  deleteCatalogCategory,
  listAdminAuthors,
  listAdminCategories,
  listAuthors,
  listCatalogCategories,
  updateCatalogCategory,
  updateCatalogAuthor,
} from '../controllers/catalogController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

export function registerCatalogRoutes(router) {
  router.get('/api/catalog/authors', listAuthors);
  router.get('/api/admin/authors', protect, requireAdmin, listAdminAuthors);
  router.post('/api/admin/authors', protect, requireAdmin, createCatalogAuthor);
  router.put('/api/admin/authors/:id', protect, requireAdmin, updateCatalogAuthor);
  router.delete('/api/admin/authors/:id', protect, requireAdmin, deleteCatalogAuthor);
  router.get('/api/catalog/categories', listCatalogCategories);
  router.get('/api/admin/categories', protect, requireAdmin, listAdminCategories);
  router.post('/api/admin/categories', protect, requireAdmin, createCatalogCategory);
  router.put('/api/admin/categories/:id', protect, requireAdmin, updateCatalogCategory);
  router.delete('/api/admin/categories/:id', protect, requireAdmin, deleteCatalogCategory);
}
