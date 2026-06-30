import { Router } from 'express';
import { getUserAddresses, addUserAddress } from './users.controller';
import { verifyToken } from '../../middleware/auth.middleware';

const router = Router();

router.get('/addresses', verifyToken, getUserAddresses);
router.post('/addresses', verifyToken, addUserAddress);

export default router;
