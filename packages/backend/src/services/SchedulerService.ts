import { CronJob } from 'cron';
import { Workflow, WorkflowTrigger } from '../types';
import { WorkflowExecutionService } from './WorkflowExecutionService';
import { WorkflowService } from './WorkflowService';

export class SchedulerService {
  private activeJobs: Map<string, CronJob> = new Map();
  private workflowExecutionService: WorkflowExecutionService;
  private workflowService: WorkflowService;

  constructor(workflowExecutionService: WorkflowExecutionService, workflowService: WorkflowService) {
    this.workflowExecutionService = workflowExecutionService;
    this.workflowService = workflowService;
  }

  async initialize() {
    console.log('[Scheduler] Initializing SchedulerService...');
    try {
      const workflows = await this.workflowService.getAllActiveWorkflowsAcrossOrgs();
      for (const workflow of workflows) {
        this.registerWorkflowSchedules(workflow);
      }
      console.log(`[Scheduler] Scheduler initialized with ${this.activeJobs.size} active jobs.`);
    } catch (error) {
      console.error('[Scheduler] Failed to initialize schedules:', error);
    }
  }

  registerWorkflowSchedules(workflow: Workflow) {
    if (workflow.status !== 'active') {
      this.unregisterWorkflowSchedules(workflow.id);
      return;
    }

    // Unregister any existing jobs for this workflow to avoid duplicates on update
    this.unregisterWorkflowSchedules(workflow.id);

    // Look for schedule triggers
    const scheduleTriggers = (workflow.triggers || []).filter(t => t.type === 'schedule' && t.enabled);

    for (const trigger of scheduleTriggers) {
      if (trigger.config.schedule?.cron) {
        this.addJob(workflow, trigger);
      }
    }
  }

  unregisterWorkflowSchedules(workflowId: string) {
    const keysToRemove: string[] = [];
    for (const [jobId, job] of this.activeJobs.entries()) {
      if (jobId.startsWith(`${workflowId}:`)) {
        job.stop();
        keysToRemove.push(jobId);
      }
    }
    keysToRemove.forEach(key => this.activeJobs.delete(key));
  }

  private addJob(workflow: Workflow, trigger: WorkflowTrigger) {
    const jobId = `${workflow.id}:${trigger.id}`;
    const cronTime = trigger.config.schedule!.cron;
    const timezone = trigger.config.schedule!.timezone || 'UTC';

    try {
      const job = new CronJob(
        cronTime, 
        async () => {
          console.log(`[Scheduler] Triggering workflow "${workflow.name}" (${workflow.id}) at ${new Date().toISOString()}`);
          try {
            await this.workflowExecutionService.executeWorkflow(
              workflow,
              { scheduledTrigger: true, triggerId: trigger.id, scheduledTime: new Date().toISOString() },
              'system'
            );
          } catch (error) {
            console.error(`[Scheduler] Error executing scheduled workflow ${workflow.id}:`, error);
          }
        },
        null,
        false,
        timezone
      );

      job.start();
      this.activeJobs.set(jobId, job);
      console.log(`[Scheduler] Registered job ${jobId} with cron: ${cronTime} (${timezone})`);
    } catch (error) {
      console.error(`[Scheduler] Failed to add cron job for workflow ${workflow.id}:`, error);
    }
  }

  getActiveJobCount(): number {
    return this.activeJobs.size;
  }
}
