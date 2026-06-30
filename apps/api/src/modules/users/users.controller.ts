import { Request, Response } from 'express';
import { db } from '../../database/db';

const getUserId = (req: Request): string => {
  return (req as any).userId || (req.headers['x-user-id'] as string) || 'u-rohan';
};

export const getUserAddresses = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const addresses = await db.getAddresses(userId);
    res.status(200).json({
      success: true,
      data: addresses
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve saved addresses',
      error: error.message
    });
  }
};

export const addUserAddress = async (req: Request, res: Response) => {
  try {
    const { name, street_address, city, state, zip_code, latitude, longitude } = req.body;

    if (!name || !street_address || !city || !state || !zip_code) {
      return res.status(400).json({
        success: false,
        message: 'Name, street address, city, state, and zip code are required fields'
      });
    }

    const userId = getUserId(req);
    const newAddress = await db.createAddress({
      user_id: userId,
      name,
      street_address,
      city,
      state,
      zip_code,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null
    });

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: newAddress
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to add address',
      error: error.message
    });
  }
};
