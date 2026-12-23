import express from 'express';
import {
  getAdminSummary,
  updateAdminConfig,
  getPendingProductsAdmin,
  verifyProductAuthenticity,
  getAllUsersAdmin,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  toggleSuspendUserAdmin,
  getAllWithdrawalsAdmin,
  processWithdrawalAdmin,
} from '../controllers/adminController.js';
import {
  getAllDisputesAdmin,
  resolveDisputeAdmin,
} from '../controllers/disputeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/summary', getAdminSummary);
router.put('/config', updateAdminConfig);

router.get('/products/pending', getPendingProductsAdmin);
router.patch('/products/:id/verify', verifyProductAuthenticity);

router.get('/disputes', getAllDisputesAdmin);
router.patch('/disputes/:id/resolve', resolveDisputeAdmin);

router.get('/users', getAllUsersAdmin);
router.patch('/users/:id/suspend', toggleSuspendUserAdmin);

router.get('/orders', getAllOrdersAdmin);
router.patch('/orders/:id/status', updateOrderStatusAdmin);

router.get('/withdrawals', getAllWithdrawalsAdmin);
router.patch('/withdrawals/:id/process', processWithdrawalAdmin);

export default router;
