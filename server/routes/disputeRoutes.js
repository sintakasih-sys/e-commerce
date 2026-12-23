import express from 'express';
import { createDispute, getMyDisputes } from '../controllers/disputeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', createDispute);
router.get('/my', getMyDisputes);

export default router;
