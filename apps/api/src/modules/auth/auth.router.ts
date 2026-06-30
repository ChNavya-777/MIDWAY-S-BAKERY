import { Router } from 'express';
import { adminLogin, sendOtp, verifyOtp, adminSendOtp, adminVerifyOtp, getMe } from './auth.controller';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/me', requireAuth, getMe);
router.post('/admin/login', adminLogin);
router.post('/admin/send-otp', adminSendOtp);
router.post('/admin/verify-otp', adminVerifyOtp);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

export default router;


