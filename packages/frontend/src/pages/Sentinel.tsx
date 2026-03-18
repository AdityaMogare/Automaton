import React, { useCallback, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import toast from 'react-hot-toast';
import {
  ShieldCheckIcon,
  CpuChipIcon,
  ArrowPathIcon,
  UserCircleIcon,
  MapIcon,
  ListBulletIcon,
} from '@heroicons/react/24/outline';
import TraceNode from '../components/Sentinel/TraceNode';
import type { SentinelTrace, SentinelTraceSummary, SentinelTraceStep } from '../types/sentinel';
import { PageHeader } from '../components/UI/PageHeader';
import { SectionCard } from '../components/UI/SectionCard';

const nodeTypes = { traceNode: TraceNode };

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchTraceSummaries(): Promise<SentinelTraceSummary[]> {
  const res = await fetch('/api/sentinel/traces', { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load traces');
  const json = await res.json();
  return json.data;
}

async function fetchTrace(id: string): Promise<SentinelTrace> {
  const res = await fetch(`/api/sentinel/traces/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Trace not found');
  const json = await res.json();
  return json.data;
}

async function fetchGuardrails() {
  const res = await fetch('/api/sentinel/guardrails', { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Failed to load guardrails');
  const json = await res.json();
  return json.data;
}

async function approveDemo(traceId: string): Promise<SentinelTrace> {
  const res = await fetch(`/api/sentinel/traces/${traceId}/approve-demo`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error || 'Approve failed');
  }
  const json = await res.json();
  return json.data;
}

function buildFlow(
  trace: SentinelTrace | undefined,
  timeTravelIndex: number
): { nodes: Node[]; edges: Edge[] } {
  if (!trace?.steps?.length) return { nodes: [], edges: [] };
  const gapX = 200;
  const baseY = 120;
  const nodes: Node[] = trace.steps.map((s) => ({
    id: s.id,
    type: 'traceNode',
    position: { x: s.index * gapX, y: baseY + (s.index % 2) * 24 },
    data: {
      label: s.label,
      kind: s.kind,
      health: s.health,
      stepIndex: s.index,
      timeTravelIndex,
      isFuture: s.index > timeTravelIndex,
    },
  }));
  const edges: Edge[] = trace.edges.map((e) => {
    const targetStep = trace.steps.find((s) => s.id === e.target);
    const edgeActive = targetStep !== undefined && targetStep.index <= timeTravelIndex;
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      animated: edgeActive,
      style: {
        stroke: edgeActive ? '#22d3ee' : '#334155',
        strokeWidth: 2,
      },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
    };
  });
  return { nodes, edges };
}

function StepInspector({ step }: { step: SentinelTraceStep | null }) {
  if (!step) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Move the timeline or click a node on the map to inspect that step.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-900 dark:text-white">{step.label}</span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {step.latencyMs}ms
        </span>
        {step.costUsd > 0 && (
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
            ${step.costUsd.toFixed(3)}
          </span>
        )}
        {step.groundednessScore != null && (
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
            Groundedness {step.groundednessScore.toFixed(2)}
          </span>
        )}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">{step.detail}</p>
      {step.promptSnapshot ? (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            Prompt at this step
          </p>
          <pre className="max-h-52 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 whitespace-pre-wrap">
            {step.promptSnapshot}
          </pre>
        </div>
      ) : (
        <p className="text-xs text-slate-400 dark:text-slate-500">No LLM prompt for this node.</p>
      )}
    </div>
  );
}

type GuardWorker = {
  id: string;
  name: string;
  description: string;
  active: boolean;
  lastEvent: string;
  metric: string;
};

export default function Sentinel() {
  const queryClient = useQueryClient();
  const [panel, setPanel] = useState<'trace' | 'guardrails'>('trace');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeTravelIndex, setTimeTravelIndex] = useState(0);

  const { data: summaries = [], isLoading: loadingList } = useQuery({
    queryKey: ['sentinel-traces'],
    queryFn: fetchTraceSummaries,
  });

  const { data: trace, isLoading: loadingTrace } = useQuery({
    queryKey: ['sentinel-trace', selectedId],
    queryFn: () => fetchTrace(selectedId!),
    enabled: !!selectedId,
  });

  const { data: guardrails } = useQuery({
    queryKey: ['sentinel-guardrails'],
    queryFn: fetchGuardrails,
  });

  useEffect(() => {
    if (summaries.length && !selectedId) {
      setSelectedId(summaries[0].id);
    }
  }, [summaries, selectedId]);

  useEffect(() => {
    if (trace?.steps?.length) {
      setTimeTravelIndex((i) => Math.min(i, trace.steps.length - 1));
    }
  }, [trace?.id, trace?.steps?.length]);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    const { nodes: n, edges: e } = buildFlow(trace, timeTravelIndex);
    setNodes(n);
    setEdges(e);
  }, [trace, timeTravelIndex, setNodes, setEdges]);

  const currentStep = trace?.steps[timeTravelIndex] ?? null;
  const maxStep = Math.max(0, (trace?.steps.length ?? 1) - 1);

  const approveMutation = useMutation({
    mutationFn: approveDemo,
    onSuccess: (data) => {
      queryClient.setQueryData(['sentinel-trace', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['sentinel-traces'] });
      toast.success('Human approved — workflow completed (demo).');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const idx = trace?.steps.findIndex((s) => s.id === node.id) ?? 0;
      if (idx >= 0) setTimeTravelIndex(idx);
    },
    [trace?.steps]
  );

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      active
        ? 'bg-indigo-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 pb-6">
      <PageHeader
        title="Automaton-Sentinel"
        subtitle="AI observability: execution map, time-travel prompts, guardrails, and self-healing (demo data)."
      >
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
            Demo
          </span>
          <span className="hidden items-center gap-1 text-xs text-slate-500 sm:flex dark:text-slate-400">
            <CpuChipIcon className="h-4 w-4" />
            Interceptor → Automaton
          </span>
        </div>
      </PageHeader>

      {/* Primary navigation: two views instead of one endless page */}
      <div
        className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
        role="tablist"
        aria-label="Sentinel sections"
      >
        <button type="button" role="tab" aria-selected={panel === 'trace'} className={tabClass(panel === 'trace')} onClick={() => setPanel('trace')}>
          <span className="flex items-center gap-2">
            <MapIcon className="h-4 w-4" />
            Mission control
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={panel === 'guardrails'}
          className={tabClass(panel === 'guardrails')}
          onClick={() => setPanel('guardrails')}
        >
          <span className="flex items-center gap-2">
            <ShieldCheckIcon className="h-4 w-4" />
            Guardrails &amp; workers
          </span>
        </button>
      </div>

      {panel === 'guardrails' && (
        <div className="space-y-4">
          <SectionCard
            step={1}
            title="Active worker nodes"
            description="Each worker is an Automaton task that can block, transform, or score traffic before/after the LLM."
          >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {guardrails?.workers?.map((w: GuardWorker) => (
                <div
                  key={w.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/40"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white">{w.name}</span>
                    <span
                      className={`h-2 w-2 rounded-full ${w.active ? 'bg-emerald-500' : 'bg-slate-400'}`}
                      title={w.active ? 'Active' : 'Off'}
                    />
                  </div>
                  <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">{w.description}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{w.lastEvent}</p>
                  <p className="mt-2 font-mono text-xs text-indigo-600 dark:text-indigo-400">{w.metric}</p>
                </div>
              ))}
            </div>
            {guardrails?.interceptor && (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
                Interceptor: <strong className="text-slate-700 dark:text-slate-300">{guardrails.interceptor.status}</strong>{' '}
                · {guardrails.interceptor.provider} · {guardrails.interceptor.requestsMirrored24h} requests mirrored (24h)
              </p>
            )}
          </SectionCard>
        </div>
      )}

      {panel === 'trace' && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-4">
          {/* Column 1 — Pick a run */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <SectionCard
              step={1}
              title="Pick a trace"
              description="Each row is one AI request mirrored into Automaton."
            >
              {loadingList && <p className="text-sm text-slate-500">Loading…</p>}
              <ul className="space-y-2">
                {summaries.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(s.id);
                        setTimeTravelIndex(0);
                      }}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        selectedId === s.id
                          ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-indigo-950/40'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                      }`}
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{s.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{s.subtitle}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            s.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                              : s.status === 'awaiting_human'
                                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-400'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {s.status.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          ${s.sessionCostUsd.toFixed(2)} / ${s.budgetLimitUsd.toFixed(2)}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>

          {/* Column 2 — Map + HITL */}
          <div className="flex min-h-[420px] flex-col gap-4 lg:col-span-5">
            {trace?.humanInLoop?.pending && (
              <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Human-in-the-loop</p>
                  <p className="text-xs text-amber-800 dark:text-amber-200/80">{trace.humanInLoop.message}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
                    <UserCircleIcon className="h-3.5 w-3.5" />
                    {trace.humanInLoop.channel}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(trace.id)}
                  className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  Simulate Approve
                </button>
              </div>
            )}

            <SectionCard
              step={2}
              title="Execution map"
              description="Green = OK · Amber = latency / cost / HITL · Red = policy or risk."
              noPadding
              className="flex min-h-[440px] flex-1 flex-col"
            >
              {loadingTrace && (
                <div className="flex flex-1 items-center justify-center p-8 text-slate-500">Loading trace…</div>
              )}
              {!loadingTrace && trace && (
                <div className="min-h-[440px] w-full flex-1 bg-slate-950 dark:bg-slate-950">
                  <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    nodeTypes={nodeTypes}
                    onNodeClick={onNodeClick}
                    fitView
                    fitViewOptions={{ padding: 0.15 }}
                    minZoom={0.35}
                    maxZoom={1.25}
                    proOptions={{ hideAttribution: true }}
                    className="h-[440px] lg:h-[min(56vh,560px)]"
                  >
                    <Background color="#475569" gap={20} />
                    <Controls className="!border-slate-600 !bg-slate-800" />
                    <MiniMap
                      nodeColor={() => '#64748b'}
                      maskColor="rgba(15, 23, 42, 0.9)"
                      className="!bg-slate-900"
                    />
                  </ReactFlow>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Column 3 — Timeline + detail */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <SectionCard
              step={3}
              title="Time-travel & inspector"
              description="Scrub the chain or click a node; prompts show for LLM steps."
            >
              {trace && (
                <>
                  <div className="mb-4">
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="sentinel-slider" className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Timeline
                      </label>
                      <span className="font-mono text-xs text-slate-500">
                        Step {timeTravelIndex} / {maxStep}
                      </span>
                    </div>
                    <input
                      id="sentinel-slider"
                      type="range"
                      min={0}
                      max={maxStep}
                      value={timeTravelIndex}
                      onChange={(e) => setTimeTravelIndex(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-700 dark:accent-indigo-500"
                    />
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                    <StepInspector step={currentStep} />
                  </div>
                </>
              )}
              {!trace && !loadingTrace && (
                <p className="text-sm text-slate-500">Select a trace to inspect steps.</p>
              )}
            </SectionCard>

            <SectionCard
              title="Self-healing"
              description="Automaton actions taken on this run (not just alerts)."
              variant="muted"
            >
              {trace && trace.selfHealing.length > 0 ? (
                <ul className="space-y-2">
                  {trace.selfHealing.map((ev, i) => (
                    <li
                      key={i}
                      className="flex gap-2 rounded-lg border border-emerald-200/80 bg-white px-3 py-2 text-sm dark:border-emerald-900/50 dark:bg-slate-900"
                    >
                      <ArrowPathIcon className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-500" />
                      <div>
                        <span className="text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                          {ev.type.replace('_', ' ')}
                        </span>
                        <p className="text-slate-600 dark:text-slate-400">{ev.message}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <ListBulletIcon className="h-4 w-4" />
                  No self-healing events on this trace. Try the &quot;Q3 revenue&quot; run.
                </p>
              )}
            </SectionCard>
          </div>
        </div>
      )}
    </div>
  );
}
