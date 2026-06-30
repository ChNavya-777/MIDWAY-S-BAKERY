import { Request, Response } from 'express';
import { db } from '../../database/db';

export const getCustomizationRequests = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    
    // In a real app, query customization_requests JOIN orders
    // Mocking here for CMS UI
    const requests = [
      {
        id: 'cr-1',
        orderId: 'mock-order-1',
        customerName: 'Ananya Rao',
        flavorProfile: 'Belgian Dark Chocolate',
        theme: '50th Anniversary',
        isRushOrder: false,
        adminStatus: 'Pending Approval',
        deliveryDate: '2026-06-20',
        createdAt: new Date().toISOString()
      },
      {
        id: 'cr-2',
        orderId: 'mock-order-2',
        customerName: 'Rahul Verma',
        flavorProfile: 'Vintage Vanilla',
        theme: 'Birthday',
        isRushOrder: true, // Example rush order
        adminStatus: 'Pending Approval',
        deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Tomorrow
        createdAt: new Date().toISOString()
      }
    ];

    res.status(200).json({
      success: true,
      requests: status ? requests.filter(r => r.adminStatus === status) : requests
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch requests' });
  }
};

export const updateCustomizationStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNotes, adjustedDeliveryTime } = req.body;
    
    // Here we'd update the DB. Mock response:
    res.status(200).json({
      success: true,
      message: `Customization request ${status.toLowerCase()}`,
      request: {
        id,
        adminStatus: status,
        adminNotes,
        adjustedDeliveryTime
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update request' });
  }
};
