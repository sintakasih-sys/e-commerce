import express from 'express';
import {
  getWalletOverview,
  requestWithdrawal,
  getMyWithdrawals,
} from '../controllers/walletController.js';
import { protect } from '../middleware/authMiddleware.js';

export const walletRouter = express.Router();
walletRouter.get('/', protect, getWalletOverview);

export const withdrawalRouter = express.Router();
withdrawalRouter.use(protect);
withdrawalRouter.post('/', requestWithdrawal);
withdrawalRouter.get('/my', getMyWithdrawals);
