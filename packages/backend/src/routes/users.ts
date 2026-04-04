import { Router, Response } from 'express';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// Get current user profile
router.get('/profile', async (req: AuthenticatedRequest, res: Response) => {
  try {
    return res.json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch user profile',
    });
  }
});

// Update user profile
router.put('/profile', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, avatar, preferences } = req.body;
    // In a real implementation, this would update the user in the database
    console.log(`Updating profile for ${req.user!.email}: ${name}, ${avatar}, ${JSON.stringify(preferences)}`);
    
    return res.json({
      success: true,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update profile',
    });
  }
});

export default router;