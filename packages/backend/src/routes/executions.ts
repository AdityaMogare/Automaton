import { Router, Response } from 'express';
import { ExecutionController } from '../controllers/ExecutionController';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);
const executionController = new ExecutionController();

// Get all executions for organization
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status, workflowId } = req.query;
    const result = await executionController.getExecutions(
      req.user!.organizationId,
      {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        workflowId: workflowId as string,
      }
    );
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch executions',
    });
  }
});

// Get execution by ID
router.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const execution = await executionController.getExecutionById(
      req.params['id']!,
      req.user!.organizationId
    );
    if (!execution) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found',
      });
    }
    return res.json({ success: true, data: execution });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch execution',
    });
  }
});

// Cancel execution
router.post('/:id/cancel', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const cancelled = await executionController.cancelExecution(
      req.params['id']!,
      req.user!.organizationId
    );
    if (!cancelled) {
      return res.status(404).json({
        success: false,
        error: 'Execution not found or cannot be cancelled',
      });
    }
    return res.json({ success: true, message: 'Execution cancelled successfully' });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel execution',
    });
  }
});

// Retry execution
router.post('/:id/retry', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const newExecution = await executionController.retryExecution(
      req.params['id']!,
      req.user!.organizationId,
      req.user!.id
    );
    return res.json({ success: true, data: newExecution });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to retry execution',
    });
  }
});

// Get execution logs
router.get('/:id/logs', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const logs = await executionController.getExecutionLogs(
      req.params['id']!,
      req.user!.organizationId
    );
    return res.json({ success: true, data: logs });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch execution logs',
    });
  }
});

export default router;
 