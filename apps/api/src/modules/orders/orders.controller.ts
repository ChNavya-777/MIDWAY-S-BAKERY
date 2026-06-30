import { Request, Response } from 'express';
import { db, TrackingEvent } from '../../database/db';

const MOCK_USER_ID = 'u-rohan';

export const getOrderDetails = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const order = await db.getOrderById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const items = await db.getOrderItems(id);
    const tracking = await db.getTrackingEvents(id);

    res.status(200).json({
      success: true,
      data: {
        order,
        items,
        tracking
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order details',
      error: error.message
    });
  }
};

export const getOrderTracking = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const order = await db.getOrderById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Live Auto-advancing Tracking Timeline Simulator
    const createdAt = new Date(order.created_at || '').getTime();
    const elapsedSeconds = (Date.now() - createdAt) / 1000;

    const currentEvents = await db.getTrackingEvents(id);
    const eventStatuses = currentEvents.map(e => e.status);

    const simulationStages = [
      {
        timeOffset: 15, // after 15 seconds
        status: 'Preparing',
        message: 'We have reviewed your order. Our chefs are preparing the fresh organic base ingredients.'
      },
      {
        timeOffset: 35, // after 35 seconds
        status: 'Baking',
        message: 'Master bakers are hand-crafting your selection. Currently at: Main Hearth Oven.'
      },
      {
        timeOffset: 55, // after 55 seconds
        status: 'Packed',
        message: 'Your delightful sins are checked and packed in our insulated signature boxes.'
      },
      {
        timeOffset: 75, // after 75 seconds
        status: 'Out for Delivery',
        message: 'Our delivery partner Arjun S. has picked up your order and is heading towards you.'
      },
      {
        timeOffset: 95, // after 95 seconds
        status: 'Delivered',
        message: 'Delivered! Enjoy your delightful sins! Thank you for ordering from Midways.'
      }
    ];

    let advanced = false;
    for (const stage of simulationStages) {
      if (elapsedSeconds >= stage.timeOffset && !eventStatuses.includes(stage.status)) {
        await db.createTrackingEvent({
          order_id: id,
          status: stage.status,
          message: stage.message
        });
        // Update main order status to reflect the new tracking stage
        await db.updateOrderStatus(id, stage.status);
        advanced = true;
      }
    }

    // Refresh events and order status if simulation updated
    const finalEvents = advanced ? await db.getTrackingEvents(id) : currentEvents;
    const finalOrder = advanced ? await db.getOrderById(id) : order;

    // Calculate dynamic ETA message based on current status
    let etaMessage = 'Preparing...';
    let minsAway = 45;

    if (finalOrder?.status === 'Order Placed') {
      etaMessage = '45 mins remaining';
      minsAway = 45;
    } else if (finalOrder?.status === 'Preparing') {
      etaMessage = '35 mins remaining';
      minsAway = 35;
    } else if (finalOrder?.status === 'Baking') {
      etaMessage = '25 mins remaining';
      minsAway = 25;
    } else if (finalOrder?.status === 'Packed') {
      etaMessage = '15 mins remaining';
      minsAway = 15;
    } else if (finalOrder?.status === 'Out for Delivery') {
      etaMessage = '8 mins away';
      minsAway = 8;
    } else if (finalOrder?.status === 'Delivered') {
      etaMessage = 'Delivered';
      minsAway = 0;
    }

    res.status(200).json({
      success: true,
      data: {
        orderId: id,
        orderNumber: finalOrder?.order_number,
        status: finalOrder?.status,
        eta: etaMessage,
        minsAway,
        timeline: finalEvents,
        deliveryPartner: {
          name: 'Arjun S.',
          rating: 4.9,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
          phone: '+919876543210',
          distanceRemainingKm: finalOrder?.status === 'Out for Delivery' ? 2.4 : 0
        }
      }
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order tracking details',
      error: error.message
    });
  }
};

export const getPastOrders = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId || (req.headers['x-user-id'] as string) || 'u-rohan';
    const orders = await db.getOrders(userId);
    
    // Enrich orders with their items
    const enrichedOrders = [];
    for (const order of orders) {
      const items = await db.getOrderItems(order.id);
      enrichedOrders.push({
        ...order,
        items
      });
    }

    res.status(200).json({
      success: true,
      data: enrichedOrders
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve past orders',
      error: error.message
    });
  }
};

export const handleReorder = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const items = await db.getOrderItems(id);

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No items found for this order to reorder'
      });
    }

    // Return the items so the frontend can add them directly to their cart store
    res.status(200).json({
      success: true,
      message: 'Reorder items retrieved successfully',
      data: items
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to process reorder request',
      error: error.message
    });
  }
};
