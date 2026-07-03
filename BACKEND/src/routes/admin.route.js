import express from 'express';
import authMiddleware from '../middleware/auth.middleware.js';
import { adminMiddleware, superAdminMiddleware } from '../middleware/admin.middleware.js';
import { 
  grantAdminAccess, 
  revokeAdminAccess, 
  getAdmins, 
  getStats, 
  getUserActivity,
  getAllProductsForAdmin,
  updateProduct,
  deleteProduct,
  getInventoryStats,
  bulkRestockProducts
} from '../controllers/admin.controller.js';

const router = express.Router();

router.get('/admins', authMiddleware, adminMiddleware, getAdmins);
router.get('/stats', authMiddleware, adminMiddleware, getStats);
router.get('/activity', authMiddleware, adminMiddleware, getUserActivity);
router.get('/products', authMiddleware, adminMiddleware, getAllProductsForAdmin);
router.get('/inventory-stats', authMiddleware, adminMiddleware, getInventoryStats);
router.put('/products/:id', authMiddleware, adminMiddleware, updateProduct);
router.delete('/products/:id', authMiddleware, adminMiddleware, deleteProduct);
router.post('/bulk-restock', authMiddleware, adminMiddleware, bulkRestockProducts);
router.post('/grant-access', authMiddleware, superAdminMiddleware, grantAdminAccess);
router.post('/revoke-access', authMiddleware, superAdminMiddleware, revokeAdminAccess);

export default router;
