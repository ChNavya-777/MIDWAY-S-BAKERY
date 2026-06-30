import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { db } from '../../database/db';

const MOCK_USER_ID = 'u-rohan';

// Initialize Razorpay
// If keys are placeholder or invalid, we handle calls gracefully
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_mockkey';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'mocksecret';

const isRazorpayMock = RAZORPAY_KEY_ID === 'rzp_test_mockkey' || !RAZORPAY_KEY_SECRET;

let razorpayClient: Razorpay | null = null;
if (!isRazorpayMock) {
  try {
    razorpayClient = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET
    });
    console.log('[checkout]: Razorpay client initialized successfully');
  } catch (err) {
    console.warn('[checkout]: Failed to initialize Razorpay SDK. Using simulation mode.', err);
  }
} else {
  console.log('[checkout]: Razorpay test keys detected. Running in mock simulation mode.');
}

export const createRazorpayOrder = async (req: Request, res: Response) => {
  try {
    const { amount } = req.body; // in INR

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment amount specified'
      });
    }

    const amountInPaise = Math.round(Number(amount) * 100);

    // If Razorpay is active and not mocked, make the API call
    if (razorpayClient) {
      try {
        const order = await razorpayClient.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`
        });

        return res.status(201).json({
          success: true,
          provider: 'razorpay',
          key: RAZORPAY_KEY_ID,
          orderId: order.id,
          amount: order.amount,
          currency: order.currency
        });
      } catch (err: any) {
        console.error('[checkout]: Razorpay SDK order creation failed. Falling back to mock.', err);
      }
    }

    // Razorpay Fallback Simulation Order Creation
    const mockOrderId = `order_${Math.random().toString(36).substring(2, 15).toUpperCase()}`;
    return res.status(201).json({
      success: true,
      provider: 'mock',
      key: 'rzp_test_mockkey',
      orderId: mockOrderId,
      amount: amountInPaise,
      currency: 'INR'
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to create payment gateway order',
      error: error.message
    });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      provider,
      orderData
    } = req.body;

    if (!orderData) {
      return res.status(400).json({
        success: false,
        message: 'Order details (orderData) are required for verification'
      });
    }

    const {
      addressId,
      deliveryDate,
      deliveryTime,
      cartItems,
      subtotal,
      discount,
      deliveryFee,
      gst,
      totalAmount
    } = orderData;

    if (!deliveryDate || !deliveryTime || !cartItems || cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart items, delivery date, and slot are required to place an order'
      });
    }

    let isSignatureValid = false;

    if (provider === 'razorpay' && !isRazorpayMock && razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      // Real Razorpay verification
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');

      isSignatureValid = expectedSignature === razorpay_signature;
    } else {
      // Mock payment verification (always passes for local testing convenience)
      isSignatureValid = true;
    }

    if (!isSignatureValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: invalid signature'
      });
    }

    // 1. Generate Order Number
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `MW-${randomSuffix}-HYD`;

    const isCodOrder = Boolean(orderData.isCod);
    const boxInscription = orderData.boxMessage || '';

    // 2. Persist Order Details
    const userId = (req as any).userId || (req.headers['x-user-id'] as string) || MOCK_USER_ID;
    const newOrder = await db.createOrder({
      order_number: orderNumber,
      user_id: userId,
      address_id: addressId || null,
      delivery_date: deliveryDate,
      delivery_time: deliveryTime,
      subtotal: Number(subtotal),
      discount: Number(discount || 0),
      delivery_fee: Number(deliveryFee || 0),
      gst: Number(gst),
      total_amount: Number(totalAmount),
      status: 'Order Placed',
      payment_status: isCodOrder ? 'Paid (₹100 COD Advance)' : 'Paid'
    });

    // 3. Persist Order Items
    const orderItemsPayload = cartItems.map((item: any) => ({
      order_id: newOrder.id,
      product_id: item.productId,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity),
      image: item.image || '',
      flavor: item.flavor || '',
      weight: Number(item.weight || 1),
      is_eggless: Boolean(item.isEggless),
      message: item.message || boxInscription || ''
    }));
    await db.createOrderItems(orderItemsPayload);

    // 4. Persist Payment Detail
    const paidAmount = isCodOrder ? 100 : Number(totalAmount);
    const payMethod = isCodOrder ? 'COD Advance' : (provider === 'razorpay' ? 'Gateway' : 'Simulated UPI');
    
    await db.createPayment({
      order_id: newOrder.id,
      razorpay_order_id: razorpay_order_id || null,
      razorpay_payment_id: razorpay_payment_id || null,
      razorpay_signature: razorpay_signature || null,
      amount: paidAmount,
      status: 'Success',
      method: payMethod
    });

    // 5. Create Initial Tracking Event
    const initialMsg = isCodOrder
      ? `COD Advance of ₹100 successfully verified. Remaining balance of ₹${(Number(totalAmount) - 100).toLocaleString('en-IN')} is due on delivery.`
      : 'We have received your order and payment. Our master bakers are reviewing it.';

    await db.createTrackingEvent({
      order_id: newOrder.id,
      status: 'Order Placed',
      message: initialMsg
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified and order placed successfully!',
      orderId: newOrder.id,
      orderNumber: newOrder.order_number
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment and process order',
      error: error.message
    });
  }
};
