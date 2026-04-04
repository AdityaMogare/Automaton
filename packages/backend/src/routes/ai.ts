import { Router, Response } from 'express';
import { AIService } from '../services/AIService';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);
const aiService = new AIService();

// Convert natural language to workflow
router.post('/natural-language-to-workflow', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required',
      });
    }

    const workflow = await aiService.naturalLanguageToWorkflow(prompt);
    
    return res.json({
      success: true,
      data: workflow,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to convert natural language to workflow',
    });
  }
});

// Optimize workflow
router.post('/optimize-workflow', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { workflow } = req.body;
    
    if (!workflow) {
      return res.status(400).json({
        success: false,
        error: 'Workflow is required',
      });
    }

    const optimizedWorkflow = await aiService.optimizeWorkflow(workflow);
    
    return res.json({
      success: true,
      data: optimizedWorkflow,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to optimize workflow',
    });
  }
});

// Predict errors
router.post('/predict-errors', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { workflow } = req.body;
    
    if (!workflow) {
      return res.status(400).json({
        success: false,
        error: 'Workflow is required',
      });
    }

    const errorPredictions = await aiService.predictErrors(workflow);
    
    return res.json({
      success: true,
      data: errorPredictions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to predict errors',
    });
  }
});

export default router;
 