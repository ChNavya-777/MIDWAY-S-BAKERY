import { Router, Request, Response } from 'express';
import { OCCASIONS, SHAPES, FLAVORS, CREAMS, THEMES } from './customizer.data';

const router = Router();

router.get('/options', (req: Request, res: Response) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        occasions: OCCASIONS,
        shapes: SHAPES,
        flavors: FLAVORS,
        creams: CREAMS,
        themes: THEMES
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve customization options',
      error: error.message
    });
  }
});

export default router;
