// Load environment variables BEFORE any other imports
// Using require() instead of import because TypeScript hoists all imports
// to the top of the file, which would cause db.ts to evaluate before dotenv runs.
require('dotenv').config();

import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import productsRouter from './modules/products/products.router';
import customizerRouter from './modules/customization/customizer.router';
import usersRouter from './modules/users/users.router';
import wishlistRouter from './modules/wishlist/wishlist.router';
import checkoutRouter from './modules/checkout/checkout.router';
import ordersRouter from './modules/orders/orders.router';
import authRouter from './modules/auth/auth.router';
import adminRouter from './modules/admin/admin.routes';
import { registerRealtimeClient } from './services/realtime.service';

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Routes
app.use('/api/products', productsRouter);
app.use('/api/customizer', customizerRouter);
app.use('/api/users', usersRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/checkout', checkoutRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

// SSE Realtime endpoint
app.get('/api/realtime', (req: Request, res: Response) => {
  registerRealtimeClient(res);
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    message: 'Midways Bakery API is operational',
    timestamp: new Date().toISOString()
  });
});

// Basic index route
app.get('/', (req: Request, res: Response) => {
  res.status(200).send('Midways API Engine');
});

// Start Server
app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});
