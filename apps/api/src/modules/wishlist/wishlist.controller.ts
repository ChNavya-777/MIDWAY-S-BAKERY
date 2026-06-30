import { Request, Response } from 'express';
import { db } from '../../database/db';

const getUserId = (req: Request): string => {
  return (req as any).userId || (req.headers['x-user-id'] as string) || 'u-rohan';
};

export const getWishlist = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const wishlist = await db.getWishlist(userId);
    res.status(200).json({
      success: true,
      data: wishlist
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve wishlist',
      error: error.message
    });
  }
};

export const toggleWishlistItem = async (req: Request, res: Response) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required to toggle wishlist status'
      });
    }

    const userId = getUserId(req);
    const result = await db.toggleWishlistItem(userId, productId);

    res.status(200).json({
      success: true,
      message: result.action === 'added' ? 'Product added to wishlist' : 'Product removed from wishlist',
      action: result.action,
      data: result.item || null
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to toggle wishlist item',
      error: error.message
    });
  }
};
