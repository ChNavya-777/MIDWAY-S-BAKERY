import { Request, Response } from 'express';
import { db } from '../../database/db';
import { uploadImage } from '../../services/cloudinary.service';
import { broadcastEvent } from '../../services/realtime.service';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await db.getCategories();
    res.status(200).json({ success: true, categories: categories || [] });
  } catch (error: any) {
    console.error('[categories]: getCategories error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories', error: error?.message });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    let { image, ...categoryData } = req.body;
    
    if (image && image.startsWith('data:image')) {
      image = await uploadImage(image, 'midways/categories');
    }
    
    const newCategory = await db.createCategory({ ...categoryData, image });
    broadcastEvent('catalog_changed', { action: 'category_create', category: newCategory });
    res.status(201).json({ success: true, category: newCategory });
  } catch (error: any) {
    console.error('[categories]: createCategory error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to create category', error: error?.message });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    let { image, ...categoryData } = req.body;
    
    if (image && image.startsWith('data:image')) {
      image = await uploadImage(image, 'midways/categories');
    }
    
    const updated = await db.updateCategory(id as string, { ...categoryData, image });
    broadcastEvent('catalog_changed', { action: 'category_update', category: updated });
    res.status(200).json({ success: true, category: updated });
  } catch (error: any) {
    console.error('[categories]: updateCategory error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to update category', error: error?.message });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.deleteCategory(id as string);
    broadcastEvent('catalog_changed', { action: 'category_delete', id });
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error: any) {
    console.error('[categories]: deleteCategory error:', error?.message || error);
    res.status(500).json({ success: false, message: 'Failed to delete category', error: error?.message });
  }
};
