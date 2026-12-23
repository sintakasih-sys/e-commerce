import express from 'express';
import {
  checkoutOrder,
  getMyOrders,
  getSellerOrders,
  getOrderById,
  updateOrderShipping,
  cancelOrder,
  simulateDeliverOrder,
  confirmOrderReceived,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/checkout', checkoutOrder);
router.get('/my', getMyOrders);
router.get('/seller', authorizeRoles('seller', 'admin'), getSellerOrders);
router.get('/:id', getOrderById);
router.patch('/:id/shipping', authorizeRoles('seller', 'admin'), updateOrderShipping);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/simulate-deliver', simulateDeliverOrder);
router.patch('/:id/confirm-received', confirmOrderReceived);

export default router;
