import { Request, Response } from 'express';
import { db } from '../../database/db';
import { uploadImage } from '../../services/cloudinary.service';
import { broadcastEvent } from '../../services/realtime.service';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await db.getProducts();
    res.status(200).json({ success: true, products: products || [] });
  } catch (error: any) {
    console.error('[catalog]: getProducts error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to fetch products', error: error?.message });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    let { image, ...productData } = req.body;
    
    // If image is a base64 string, upload it to Cloudinary
    if (image && image.startsWith('data:image')) {
      image = await uploadImage(image, 'midways/products');
    }
    
    const newProduct = await db.createProduct({ ...productData, image });
    broadcastEvent('catalog_changed', { action: 'create', product: newProduct });
    res.status(201).json({ success: true, product: newProduct });
  } catch (error: any) {
    console.error('[catalog]: createProduct error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to create product', error: error?.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let { image, ...productData } = req.body;
    
    if (image && image.startsWith('data:image')) {
      image = await uploadImage(image, 'midways/products');
    }
    
    const updated = await db.updateProduct(id as string, { ...productData, image });
    broadcastEvent('catalog_changed', { action: 'update', product: updated });
    res.status(200).json({ success: true, product: updated });
  } catch (error: any) {
    console.error('[catalog]: updateProduct error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to update product', error: error?.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.deleteProduct(id as string);
    broadcastEvent('catalog_changed', { action: 'delete', id });
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    console.error('[catalog]: deleteProduct error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to delete product', error: error?.message });
  }
};
