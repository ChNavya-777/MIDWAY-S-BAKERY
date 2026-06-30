import { Request, Response } from 'express';
import { db } from '../../database/db';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category, search, sort } = req.query;
    
    let allProducts = await db.getProducts();

    // Filter by category
    if (category && category !== 'all') {
      const catStr = String(category).toLowerCase();
      if (catStr === 'eggless') {
        allProducts = allProducts.filter(p => p.tag?.toLowerCase() === 'eggless');
      } else {
        allProducts = allProducts.filter(p => p.category?.toLowerCase() === catStr);
      }
    }

    // Filter by search query
    if (search) {
      const query = String(search).toLowerCase();
      allProducts = allProducts.filter(
        p => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
      );
    }

    // Sorting
    if (sort) {
      const sortStr = String(sort);
      if (sortStr === 'price-low-high') {
        allProducts.sort((a, b) => a.price - b.price);
      } else if (sortStr === 'price-high-low') {
        allProducts.sort((a, b) => b.price - a.price);
      } else if (sortStr === 'rating') {
        allProducts.sort((a, b) => b.rating - a.rating);
      }
    }

    res.status(200).json({
      success: true,
      count: allProducts.length,
      data: allProducts
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: error.message
    });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const allProducts = await db.getProducts();
    const product = allProducts.find(p => p.id === id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with id ${id} not found`
      });
    }

    // Fetch related products (same category, excluding current)
    const related = allProducts
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, 4);

    res.status(200).json({
      success: true,
      data: {
        product,
        related,
        addons: [] // Addons can be stored in db too if needed
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product details'
    });
  }
};

export const getAddons = async (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: [] });
};

export const softDeleteProduct = async (req: Request, res: Response) => {
  // Can be implemented via db method if needed
  res.status(200).json({ success: true, message: 'Soft deleted' });
};
