import express from 'express';
import { getPublicConfig } from '../controllers/productController.js';

const router = express.Router();

router.get('/', getPublicConfig);

export default router;
