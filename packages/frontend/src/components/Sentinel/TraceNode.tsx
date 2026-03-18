import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import type { SentinelHealth, SentinelStepKind } from '../../types/sentinel';

export type TraceNodeData = {
  label: string;
  kind: SentinelStepKind;
  health: SentinelHealth;
  stepIndex: number;
  timeTravelIndex: number;
  isFuture: boolean;
};

const healthRing: Record<SentinelHealth, string> = {
  success: 'shadow-[0_0_20px_rgba(34,197,94,0.45)] ring-2 ring-emerald-500/80',
  warning: 'shadow-[0_0_20px_rgba(234,179,8,0.5)] ring-2 ring-amber-400/90',
  error: 'shadow-[0_0_22px_rgba(239,68,68,0.55)] ring-2 ring-red-500/90',
};

const kindColors: Record<SentinelStepKind, string> = {
  guard: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  llm: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  tool: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  worker: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
  human: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

function TraceNodeInner({ data }: NodeProps<TraceNodeData>) {
  const { label, kind, health, stepIndex, timeTravelIndex, isFuture } = data;
  const isActiveStep = stepIndex === timeTravelIndex;

  return (
    <>
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-slate-600 !bg-slate-500" />
      <div
        className={`min-w-[140px] max-w-[180px] rounded-xl border border-slate-600/80 bg-slate-900/95 px-3 py-2.5 transition-all duration-300 ${
          healthRing[health]
        } ${isFuture ? 'opacity-35 scale-95' : 'opacity-100'} ${isActiveStep ? 'ring-offset-2 ring-offset-slate-950 ring-2 ring-cyan-400' : ''}`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-1">
          <span
            className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide border ${kindColors[kind]}`}
          >
            {kind}
          </span>
          <span className="font-mono text-[10px] text-slate-500">#{stepIndex}</span>
        </div>
        <p className="text-xs font-semibold leading-snug text-slate-100">{label}</p>
      </div>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-slate-600 !bg-slate-500" />
    </>
  );
}

export default memo(TraceNodeInner);
