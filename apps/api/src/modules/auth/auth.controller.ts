import { Request, Response } from 'express';
import { db } from '../../database/db';
import jwt from 'jsonwebtoken';
import { Resend } from 'resend';
import bcrypt from 'bcryptjs';

const resend = new Resend(process.env.RESEND_API_KEY || 're_mock123');
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    // 1. Fallback initial/super admin check
    if (email === 'admin@midways.com' && password === 'admin123') {
      const token = jwt.sign(
        { id: 'admin_1', role: 'admin', email, name: 'System Admin', isAdmin: true },
        JWT_SECRET,
        { expiresIn: '36h' } // 36 hours expiration for admins
      );
      return res.status(200).json({
        success: true,
        token,
        user: { id: 'admin_1', name: 'System Admin', email, role: 'Super Admin', isAdmin: true }
      });
    }

    // 2. Query admin user from database if Supabase is configured
    try {
      const admin = await db.getAdminByEmail(email);
      if (admin && admin.isActive) {
        const isPasswordMatch = bcrypt.compareSync(password, admin.password);
        if (isPasswordMatch) {
          const token = jwt.sign(
            { id: admin.id, role: 'admin', email: admin.email, name: admin.name, isAdmin: true },
            JWT_SECRET,
            { expiresIn: '36h' } // 36 hours expiration for admins
          );
          return res.status(200).json({
            success: true,
            token,
            user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role, isAdmin: true }
          });
        }
      }
    } catch (dbErr) {
      console.warn('[auth.controller]: Database lookup failed or Supabase not fully connected.', dbErr);
    }
    
    res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Admin login failed' });
  }
};

// In-memory stores for OTPs (in production use Redis)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();
const adminOtpStore = new Map<string, { otp: string; expiresAt: number }>();

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP for 10 minutes
    otpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });
    
    if (process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes('your_api_key')) {
      await resend.emails.send({
        from: 'MIDWAYS Bakery <onboarding@resend.dev>',
        to: email,
        subject: 'Your MIDWAYS Login Code',
        html: `<p>Your login code is: <strong>${otp}</strong>. It expires in 10 minutes.</p>`
      });
      console.log(`[Auth] OTP sent to ${email} via Resend`);
    } else {
      console.log(`[Auth] Mock OTP for ${email}: ${otp}`);
    }

    res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    
    const record = otpStore.get(email);
    if (!record) {
      return res.status(400).json({ success: false, message: 'No OTP requested for this email' });
    }
    
    if (Date.now() > record.expiresAt) {
      otpStore.delete(email);
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }
    
    if (record.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    
    otpStore.delete(email);
    
    // Ensure user exists
    let user = await db.getUserByEmail(email);
    if (!user) {
      user = await db.createUser({ email, name: email.split('@')[0] });
    }
    
    // 72 hours expiration for user side
    const token = jwt.sign({ id: user.id, role: 'user' }, JWT_SECRET, { expiresIn: '72h' });
    
    res.status(200).json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
};

export const adminSendOtp = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    // Verify it's an authorized admin email
    let isAdminAuthorized = email === 'admin@midways.com';
    if (!isAdminAuthorized) {
      try {
        const admin = await db.getAdminByEmail(email);
        if (admin && admin.isActive) {
          isAdminAuthorized = true;
        }
      } catch (dbErr) {
        console.warn('[auth.controller]: DB verification of admin email failed.', dbErr);
      }
    }

    if (!isAdminAuthorized) {
      return res.status(403).json({ success: false, message: 'Access denied: Not an administrator email' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP for 10 minutes
    adminOtpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

    if (process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes('your_api_key')) {
      await resend.emails.send({
        from: 'MIDWAYS Bakery <onboarding@resend.dev>',
        to: email,
        subject: 'Your MIDWAYS Admin Login Code',
        html: `<p>Your administrator secure login code is: <strong>${otp}</strong>. It expires in 10 minutes.</p>`
      });
      console.log(`[Auth Admin] OTP sent to ${email} via Resend`);
    } else {
      console.log(`[Auth Admin] Mock OTP for ${email}: ${otp}`);
    }

    res.status(200).json({ success: true, message: 'Admin OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send admin OTP' });
  }
};

export const adminVerifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    const record = adminOtpStore.get(email);
    if (!record) {
      return res.status(400).json({ success: false, message: 'No OTP requested for this administrator email' });
    }

    if (Date.now() > record.expiresAt) {
      adminOtpStore.delete(email);
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    adminOtpStore.delete(email);

    // Get admin user profile
    let adminProfile = { id: 'admin_1', name: 'System Admin', email, role: 'Super Admin', isAdmin: true };
    if (email !== 'admin@midways.com') {
      try {
        const adminFromDb = await db.getAdminByEmail(email);
        if (adminFromDb) {
          adminProfile = {
            id: adminFromDb.id,
            name: adminFromDb.name,
            email: adminFromDb.email,
            role: adminFromDb.role,
            isAdmin: true
          };
        }
      } catch (dbErr) {
        console.warn('[auth.controller]: Could not load admin profile on OTP verify.', dbErr);
      }
    }

    // 36 hours expiration for admin side
    const token = jwt.sign(
      { id: adminProfile.id, role: 'admin', email: adminProfile.email, name: adminProfile.name, isAdmin: true },
      JWT_SECRET,
      { expiresIn: '36h' }
    );

    res.status(200).json({ success: true, token, user: adminProfile });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to verify admin OTP' });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const decoded = (req as any).user;
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }

    if (decoded.role === 'admin' || decoded.isAdmin) {
      return res.status(200).json({
        success: true,
        user: {
          id: decoded.id,
          name: decoded.name || 'System Admin',
          email: decoded.email,
          role: decoded.role || 'Super Admin',
          isAdmin: true
        }
      });
    }

    // Standard user path
    const userId = decoded.id || decoded.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    try {
      const user = await db.getUserById(userId);
      if (user) {
        return res.status(200).json({
          success: true,
          user
        });
      }
    } catch (dbErr) {
      console.warn('[auth.controller]: DB user fetch failed, using fallback user info.', dbErr);
    }

    // Fallback if db is offline or user not found but token is valid
    return res.status(200).json({
      success: true,
      user: {
        id: userId,
        email: decoded.email || 'user@example.com',
        name: decoded.name || 'Heritage Member'
      }
    });
  } catch (error) {
    console.error('[auth.controller]: getMe error', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve user session' });
  }
};

