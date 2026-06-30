import { Router } from 'express';
import { getProducts, getProductById, getAddons, softDeleteProduct } from './products.controller';

const router = Router();

router.get('/', getProducts);
router.get('/addons', getAddons);
router.get('/:id', getProductById);
router.delete('/:id', softDeleteProduct);

export default router;
