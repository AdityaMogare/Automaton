import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactFlow, {
  useNodesState,
  useEdgesState,
  addEdge,
  Background,
  Controls,
  MiniMap,
  Connection,
  Edge,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Workflow, WorkflowNode, WorkflowEdge, WorkflowTrigger } from '../types';
import { SectionCard } from '../components/UI/SectionCard';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchWorkflow(id: string): Promise<Workflow> {
  const res = await fetch(`/api/workflows/${id}`, { headers: getAuthHeaders() });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Workflow not found');
  }
  const data = await res.json();
  return data.data;
}

async function updateWorkflow(id: string, body: Partial<Workflow>): Promise<Workflow> {
  const res = await fetch(`/api/workflows/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update workflow');
  }
  const data = await res.json();
  return data.data;
}

async function createWorkflow(body: Partial<Workflow>): Promise<Workflow> {
  const res = await fetch('/api/workflows', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create workflow');
  }
  const data = await res.json();
  return data.data;
}

function workflowToFlow(workflow: Workflow): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = (workflow.nodes || []).map((n) => ({
    id: n.id,
    type: 'default',
    position: n.position || { x: 0, y: 0 },
    data: { label: (n.data && n.data.label) || n.type || n.id },
  }));
  const edges: Edge[] = (workflow.edges || []).map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: typeof e.label === 'string' ? e.label : undefined,
  }));
  return { nodes, edges };
}

function flowToWorkflowNodesEdges(nodes: Node[], edges: Edge[]): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } {
  const wNodes: WorkflowNode[] = nodes.map((n) => {
    const label = (typeof n.data === 'object' && n.data && 'label' in n.data ? (n.data as { label: string }).label : n.id) as string;
    let type: WorkflowNode['type'] = (n.type as WorkflowNode['type']) || 'transform';
    if (label && label.toLowerCase() === 'start') type = 'start';
    else if (label && label.toLowerCase() === 'end') type = 'end';
    return {
      id: n.id,
      type,
      position: n.position || { x: 0, y: 0 },
      data: { label: String(label) },
      config: {},
    };
  });
  const wEdges: WorkflowEdge[] = edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: typeof e.label === 'string' ? e.label : undefined,
  }));
  return { nodes: wNodes, edges: wEdges };
}

const NODE_TYPES: WorkflowNode['type'][] = ['start', 'end', 'email', 'delay', 'condition', 'webhook', 'transform', 'http'];

const WorkflowDesigner: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isNew = id === 'new' || !id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Workflow['status']>('draft');
  const [triggers, setTriggers] = useState<WorkflowTrigger[]>([]);
  const [addNodeType, setAddNodeType] = useState<WorkflowNode['type']>('transform');

  const { data: workflow, isLoading, error } = useQuery({
    queryKey: ['workflow', id],
    queryFn: () => fetchWorkflow(id!),
    enabled: !isNew && !!id,
  });

  const initial = useMemo(() => {
    if (workflow) {
      const { nodes, edges } = workflowToFlow(workflow);
      return { nodes, edges };
    }
    if (isNew) {
      const startId = 'start-1';
      return {
        nodes: [
          { id: startId, type: 'default', position: { x: 100, y: 100 }, data: { label: 'Start' } },
          { id: 'end-1', type: 'default', position: { x: 100, y: 220 }, data: { label: 'End' } },
        ],
        edges: [{ id: 'e1', source: startId, target: 'end-1' }],
      };
    }
    return { nodes: [], edges: [] };
  }, [workflow?.id, isNew]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);

  useEffect(() => {
    if (workflow) {
      const { nodes: n, edges: e } = workflowToFlow(workflow);
      setNodes(n);
      setEdges(e);
      setName(workflow.name);
      setDescription(workflow.description || '');
      setStatus(workflow.status);
      setTriggers(workflow.triggers || []);
    } else if (isNew) {
      setNodes(initial.nodes);
      setEdges(initial.edges);
      setName('New Workflow');
      setDescription('');
      setStatus('draft');
      setTriggers([{ id: 'manual-1', type: 'manual', config: {}, enabled: true }]);
    }
  }, [workflow?.id, isNew]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const createMutation = useMutation({
    mutationFn: createWorkflow,
    onSuccess: (w) => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow created');
      navigate(`/workflows/${w.id}`, { replace: true });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id: wId, body }: { id: string; body: Partial<Workflow> }) => updateWorkflow(wId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      queryClient.invalidateQueries({ queryKey: ['workflow', id] });
      toast.success('Workflow saved');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSave = () => {
    const { nodes: wNodes, edges: wEdges } = flowToWorkflowNodesEdges(nodes, edges);
    const payload = {
      name,
      description,
      status,
      nodes: wNodes,
      edges: wEdges,
      triggers,
    };

    if (isNew) {
      createMutation.mutate(payload);
    } else if (id) {
      updateMutation.mutate({ id, body: payload });
    }
  };

  const addNode = (type: WorkflowNode['type']) => {
    const newId = `${type}-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        id: newId,
        type: 'default',
        position: { x: 250 + nds.length * 30, y: 150 },
        data: { label: type.charAt(0).toUpperCase() + type.slice(1) },
      },
    ]);
  };

  const addTrigger = (type: WorkflowTrigger['type']) => {
    const newTrigger: WorkflowTrigger = {
      id: `${type}-${Date.now()}`,
      type,
      config: type === 'schedule' ? { schedule: { cron: '0 * * * *', timezone: 'UTC' } } : {},
      enabled: true,
    };
    setTriggers([...triggers, newTrigger]);
  };

  const removeTrigger = (id: string) => {
    setTriggers(triggers.filter((t) => t.id !== id));
  };

  const updateTriggerConfig = (id: string, config: any) => {
    setTriggers(triggers.map((t) => (t.id === id ? { ...t, config: { ...t.config, ...config } } : t)));
  };

  if (!isNew && isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500 dark:text-slate-400">
        Loading workflow...
      </div>
    );
  }
  if (!isNew && error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30">
        <p className="text-red-800 dark:text-red-200">{error instanceof Error ? error.message : 'Failed to load'}</p>
        <Link to="/workflows" className="mt-3 inline-block text-sm font-medium text-indigo-600 dark:text-indigo-400">
          ← Back to workflows
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {/* Row 1: wayfinding + save */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <Link
          to="/workflows"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Workflows
        </Link>
        <div className="hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-700" />
        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Designer</h1>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={createMutation.isPending || updateMutation.isPending}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {/* Row 2: workflow meta */}
      <SectionCard step={1} title="Workflow details" description="Name, status, and description apply to this workflow.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Workflow name"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Workflow['status'])}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this workflow does"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>
      </SectionCard>

      {/* Row 2.5: triggers */}
      <SectionCard
        step={1.5}
        title="Triggers"
        description="How this workflow starts. Add a schedule for automated execution."
        action={
          <button
            type="button"
            onClick={() => addTrigger('schedule')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <PlusIcon className="h-4 w-4" />
            Add Schedule
          </button>
        }
      >
        <div className="space-y-4">
          {triggers.filter(t => t.type !== 'manual').length === 0 && (
            <p className="text-center py-4 text-sm text-slate-500 italic">No automated triggers configured. Manual execution only.</p>
          )}
          {triggers.filter(t => t.type !== 'manual').map((trigger) => (
            <div key={trigger.id} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex-1 min-w-[200px]">
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Trigger Type</label>
                <div className="text-sm font-medium text-slate-900 dark:text-white capitalize">{trigger.type}</div>
              </div>
              
              {trigger.type === 'schedule' && (
                <div className="flex-2 min-w-[200px]">
                  <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Cron Expression (e.g. 0 * * * *)</label>
                  <input
                    type="text"
                    value={trigger.config.schedule?.cron || ''}
                    onChange={(e) => updateTriggerConfig(trigger.id, { schedule: { ...trigger.config.schedule, cron: e.target.value } })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => removeTrigger(trigger.id)}
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Row 3: canvas */}
      <SectionCard
        step={2}
        title="Canvas"
        description="Drag nodes, connect edges. Add nodes from the dropdown."
        noPadding
        className="flex min-h-0 flex-1 flex-col"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={addNodeType}
              onChange={(e) => setAddNodeType(e.target.value as WorkflowNode['type'])}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {NODE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => addNode(addNodeType)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <PlusIcon className="h-4 w-4" />
              Add node
            </button>
          </div>
        }
      >
        <div className="h-[min(65vh,640px)] min-h-[400px] w-full rounded-b-2xl border-t border-slate-100 dark:border-slate-800">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            className="rounded-b-2xl bg-slate-50 dark:bg-slate-950"
            proOptions={{ hideAttribution: true }}
          >
            <Background />
            <Controls className="!border-slate-200 !bg-white dark:!border-slate-700 dark:!bg-slate-900" />
            <MiniMap className="!border-slate-200 dark:!border-slate-700" />
          </ReactFlow>
        </div>
      </SectionCard>
    </div>
  );
};

export default WorkflowDesigner;
