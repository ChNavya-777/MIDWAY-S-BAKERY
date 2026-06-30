import { Router } from 'express';
import { getAdminProfile } from './admin.controller';
import { getOrders, updateOrderStatus, refundOrder } from './orders.controller';
import { getCustomizationRequests, updateCustomizationStatus } from './customizations.controller';
import { getProducts, createProduct, updateProduct, deleteProduct } from './catalog.controller';
import { getCategories, createCategory, updateCategory, deleteCategory } from './categories.controller';
import { getCms, updateCms } from './cms.controller';
import { getUsers, deleteUser } from './users.controller';
import { requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// Dashboard / Profile
router.get('/auth/me', requireAdmin, getAdminProfile);

// CMS
router.get('/cms/:page', getCms);
router.put('/cms/:page', requireAdmin, updateCms);

// Catalog - Products
router.get('/catalog/products', requireAdmin, getProducts);
router.post('/catalog/products', requireAdmin, createProduct);
router.put('/catalog/products/:id', requireAdmin, updateProduct);
router.delete('/catalog/products/:id', requireAdmin, deleteProduct);

// Catalog - Categories
router.get('/catalog/categories', requireAdmin, getCategories);
router.post('/catalog/categories', requireAdmin, createCategory);
router.put('/catalog/categories/:id', requireAdmin, updateCategory);
router.delete('/catalog/categories/:id', requireAdmin, deleteCategory);

// Orders
router.get('/orders', requireAdmin, getOrders);
router.patch('/orders/:id/status', requireAdmin, updateOrderStatus);
router.post('/orders/:id/refund', requireAdmin, refundOrder);

// Customizations
router.get('/customizations', requireAdmin, getCustomizationRequests);
router.patch('/customizations/:id', requireAdmin, updateCustomizationStatus);

// Users
router.get('/users', requireAdmin, getUsers);
router.delete('/users/:id', requireAdmin, deleteUser);

export default router;
