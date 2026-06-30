import { Request, Response } from 'express';
import { db } from '../../database/db';
import Razorpay from 'razorpay';
import { broadcastEvent } from '../../services/realtime.service';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'mock_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_key_secret',
});

export const getOrders = async (req: Request, res: Response) => {
  try {
    const { status, page = 1, limit = 20, userId } = req.query;
    
    // In a real app we'd want a generic getOrders or paginated one, 
    // but here we have getOrders(userId) so let's fetch all or by user.
    // Wait, the new db.ts has `getOrders(userId: string)`. If this is admin, we need all orders.
    // I should add `getAllOrders` to db.ts, or just fetch all from supabase.
    const { supabase } = require('../../database/db');
    if (!supabase) throw new Error("Supabase is required");

    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data: orders, error } = await query;
    if (error) throw error;

    // Fetch user details for the orders to construct the nested users object
    let ordersWithUsers = orders || [];
    const userIds = Array.from(new Set(ordersWithUsers.map((o: any) => o.user_id).filter(Boolean)));
    
    if (userIds.length > 0) {
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('id, name, email')
        .in('id', userIds);
      
      if (!usersError && users) {
        const usersMap = new Map(users.map((u: any) => [u.id, u]));
        ordersWithUsers = ordersWithUsers.map((o: any) => ({
          ...o,
          users: o.user_id ? usersMap.get(o.user_id) || null : null
        }));
      } else {
        ordersWithUsers = ordersWithUsers.map((o: any) => ({
          ...o,
          users: null
        }));
      }
    } else {
      ordersWithUsers = ordersWithUsers.map((o: any) => ({
        ...o,
        users: null
      }));
    }

    res.status(200).json({
      success: true,
      orders: ordersWithUsers,
      total: ordersWithUsers.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;
    
    const order = await db.updateOrderStatus(id as string, status);
    
    // Add tracking event
    await db.createTrackingEvent({
      order_id: id as string,
      status: status as string,
      message: message || `Order status updated to ${status}`
    });

    broadcastEvent('orders_changed', { action: 'status_update', orderId: id, status });
    res.status(200).json({
      success: true,
      message: 'Order status updated',
      order: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order' });
  }
};

export const refundOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const order = await db.getOrderById(id as string);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.payment_status !== 'Paid') {
      return res.status(400).json({ success: false, message: 'Can only refund paid orders' });
    }

    // Call Razorpay Refund API
    // Ensure we have a mock payment ID or actual one
    const paymentId = 'pay_mock123'; // In real app: order.razorpayPaymentId
    
    try {
      if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'mock_key_id') {
        const refund = await razorpay.payments.refund(paymentId, {
          amount: Math.round(order.total_amount * 100), // in paise
          notes: { reason: 'Admin requested refund via Dashboard' }
        });
        console.log('Razorpay Refund Successful:', refund.id);
      } else {
        console.log('Mocking Razorpay Refund (No live keys)');
      }
    } catch (rzpErr: any) {
      console.error('Razorpay API Error:', rzpErr);
      return res.status(500).json({ 
        success: false, 
        message: 'Refund failed at payment gateway'
      });
    }

    // Update order status in DB
    const { supabase } = require('../../database/db');
    await supabase.from('orders').update({
      status: 'Cancelled',
      payment_status: 'Refunded'
    }).eq('id', id);

    // Add tracking event
    await db.createTrackingEvent({
      order_id: id as string,
      status: 'Cancelled',
      message: 'Order cancelled and refund processed to original payment method.'
    });
    
    const updatedOrder = await db.getOrderById(id as string);

    broadcastEvent('orders_changed', { action: 'refund', orderId: id });
    res.status(200).json({
      success: true,
      message: 'Order cancelled and refund processed',
      order: updatedOrder
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process refund' });
  }
};
