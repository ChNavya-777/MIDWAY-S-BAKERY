import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'midways_secret_token_key';

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const xUserId = req.headers['x-user-id'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId?: string; id?: string };
      (req as any).userId = decoded.userId || decoded.id;
      return next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
  }

  // Fallback to x-user-id for backwards compatibility/offline testing
  if (xUserId) {
    (req as any).userId = xUserId as string;
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'Authentication token or user ID is required'
  });
};
