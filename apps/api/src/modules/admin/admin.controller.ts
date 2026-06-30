import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../../database/db';

const JWT_SECRET = process.env.JWT_SECRET || 'midways-admin-super-secret-key';

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // In a real DB, you'd fetch from admin_users joined with roles
    // For now, we mock the super admin since the db doesn't have data yet
    // MOCK SUPER ADMIN: admin@midways.com / admin123
    
    if (email === 'admin@midways.com' && password === 'admin123') {
      const token = jwt.sign(
        { 
          id: 'admin-1', 
          role: 'Super Admin', 
          name: 'System Admin',
          isAdmin: true 
        }, 
        JWT_SECRET, 
        { expiresIn: '24h' }
      );

      return res.status(200).json({
        success: true,
        token,
        admin: {
          id: 'admin-1',
          name: 'System Admin',
          email: 'admin@midways.com',
          role: 'Super Admin'
        }
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  } catch (error) {
    console.error('Admin Login Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAdminProfile = async (req: any, res: Response) => {
  try {
    // req.admin is set by the verifyAdminToken middleware
    res.status(200).json({
      success: true,
      admin: req.admin
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
