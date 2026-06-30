import { Router } from 'express';
import { getOrderDetails, getOrderTracking, getPastOrders, handleReorder } from './orders.controller';
import { verifyToken } from '../../middleware/auth.middleware';

const router = Router();

router.get('/history', verifyToken, getPastOrders);
router.get('/:id', getOrderDetails);
router.get('/:id/tracking', getOrderTracking);
router.post('/:id/reorder', verifyToken, handleReorder);

export default router;
