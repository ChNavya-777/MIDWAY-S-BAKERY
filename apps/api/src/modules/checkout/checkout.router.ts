import { Router } from 'express';
import { createRazorpayOrder, verifyPayment } from './checkout.controller';
import { verifyToken } from '../../middleware/auth.middleware';

const router = Router();

router.post('/razorpay-order', verifyToken, createRazorpayOrder);
router.post('/verify', verifyToken, verifyPayment);

export default router;
