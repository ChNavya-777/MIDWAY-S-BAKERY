import { Router } from 'express';
import { getWishlist, toggleWishlistItem } from './wishlist.controller';
import { verifyToken } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', verifyToken, getWishlist);
router.post('/', verifyToken, toggleWishlistItem);

export default router;
