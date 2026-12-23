import express from 'express';
import { getEscrowByOrderId } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/order/:orderId', protect, getEscrowByOrderId);

export default router;
