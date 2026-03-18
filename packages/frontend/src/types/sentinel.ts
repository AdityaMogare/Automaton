export type SentinelHealth = 'success' | 'warning' | 'error';

export type SentinelStepKind = 'guard' | 'llm' | 'tool' | 'worker' | 'human';

export interface SentinelTraceStep {
  id: string;
  index: number;
  label: string;
  kind: SentinelStepKind;
  health: SentinelHealth;
  latencyMs: number;
  costUsd: number;
  promptSnapshot: string | null;
  detail: string;
  groundednessScore: number | null;
}

export interface SentinelSelfHealEvent {
  stepId: string;
  type: 'auto_retry' | 'model_fallback' | string;
  message: string;
}

export interface SentinelHumanInLoop {
  pending: boolean;
  channel: string;
  message: string;
  resolvedAt?: string;
  resolution?: string;
}

export interface SentinelTrace {
  id: string;
  title: string;
  subtitle: string;
  model: string;
  sessionCostUsd: number;
  budgetLimitUsd: number;
  status: string;
  startedAt: string;
  completedAt: string | null;
  steps: SentinelTraceStep[];
  edges: { id: string; source: string; target: string }[];
  selfHealing: SentinelSelfHealEvent[];
  humanInLoop: SentinelHumanInLoop | null;
}

export interface SentinelTraceSummary {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  sessionCostUsd: number;
  budgetLimitUsd: number;
  stepCount: number;
  startedAt: string;
  model: string;
}

export interface SentinelGuardrailWorker {
  id: string;
  name: string;
  description: string;
  active: boolean;
  lastEvent: string;
  metric: string;
}
