import { Request, Response } from 'express';
import { db } from '../../database/db';
import { broadcastEvent } from '../../services/realtime.service';
import { uploadImage } from '../../services/cloudinary.service';

const processImages = async (obj: any): Promise<any> => {
  if (!obj) return obj;
  if (typeof obj === 'string') {
    if (obj.startsWith('data:image')) {
      try {
        return await uploadImage(obj, 'midways/cms');
      } catch (err) {
        console.error('Failed to upload image in CMS processor:', err);
        return obj;
      }
    }
    return obj;
  }
  if (Array.isArray(obj)) {
    return Promise.all(obj.map(item => processImages(item)));
  }
  if (typeof obj === 'object') {
    const res: any = {};
    for (const key of Object.keys(obj)) {
      res[key] = await processImages(obj[key]);
    }
    return res;
  }
  return obj;
};

export const getCms = async (req: Request, res: Response) => {
  try {
    const { page } = req.params;
    const content = await db.getCmsContent(page as string);
    res.status(200).json({ success: true, data: content?.content || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch CMS content' });
  }
};

export const updateCms = async (req: Request, res: Response) => {
  try {
    const { page } = req.params;
    const content = await processImages(req.body);
    const updated = await db.updateCmsContent(page as string, content);
    broadcastEvent('cms_changed', { page, content: updated?.content });
    res.status(200).json({ success: true, data: updated?.content });
  } catch (error) {
    console.error('CMS update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update CMS content' });
  }
};
