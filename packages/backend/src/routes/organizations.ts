import { Router, Response } from 'express';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Get organization details
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    // In a real implementation, this would fetch organization details from database
    const organization = {
      id: req.user!.organizationId,
      name: 'Demo Organization',
      domain: 'demo.com',
      settings: {
        maxWorkflows: 100,
        maxExecutionsPerMonth: 1000,
        allowedIntegrations: ['email', 'webhook', 'database'],
        aiFeaturesEnabled: true,
      },
    };

    return res.json({
      success: true,
      data: organization,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch organization',
    });
  }
});

// Update organization settings
router.put('/settings', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { settings } = req.body;
    // In a real implementation, this would update organization settings in database
    console.log(`Updating settings: ${JSON.stringify(settings)}`);
    
    return res.json({
      success: true,
      message: 'Organization settings updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update organization settings',
    });
  }
});

export default router;
 