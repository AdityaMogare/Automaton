import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { PlusIcon, Squares2X2Icon } from '@heroicons/react/24/outline';
import { Workflow } from '../types';
import { PageHeader } from '../components/UI/PageHeader';
import { Button } from '../components/UI/Button';
import { EmptyState } from '../components/UI/EmptyState';
import { CreateWorkflowModal } from '../components/Workflows/CreateWorkflowModal';
import { WorkflowCard } from '../components/Workflows/WorkflowCard';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('authToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchWorkflows(): Promise<{
  data: Workflow[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const res = await fetch('/api/workflows', { headers: getAuthHeaders() });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch workflows');
  }
  return res.json();
}

async function createWorkflow(body: {
  name: string;
  description?: string;
}): Promise<Workflow> {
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

async function deleteWorkflow(id: string): Promise<void> {
  const res = await fetch(`/api/workflows/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to delete workflow');
  }
}

export default function WorkflowList() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['workflows'],
    queryFn: fetchWorkflows,
  });

  const createMutation = useMutation({
    mutationFn: createWorkflow,
    onSuccess: (workflow) => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow created');
      setModalOpen(false);
      navigate(`/workflows/${workflow.id}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWorkflow,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow deleted');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCreate = (payload: { name: string; description?: string }) => {
    createMutation.mutate(payload);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this workflow? This cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  const workflows = data?.data ?? [];
  const isEmpty = !isLoading && !error && workflows.length === 0;

  return (
    <>
      <div className="space-y-8">
        <PageHeader
          title="Workflows"
          subtitle="Manage and automate your business processes."
        >
          <Button
            variant="primary"
            size="md"
            leftIcon={<PlusIcon className="h-5 w-5" />}
            onClick={() => setModalOpen(true)}
          >
            New workflow
          </Button>
        </PageHeader>

        {isLoading && (
          <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/30">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-500" />
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading workflows...
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50/50 p-8 text-center dark:border-red-900/50 dark:bg-red-900/10">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">
              {error instanceof Error ? error.message : 'Failed to load workflows'}
            </p>
          </div>
        )}

        {isEmpty && !isLoading && !error && (
          <EmptyState
            icon={<Squares2X2Icon className="h-7 w-7" />}
            title="No workflows yet"
            description="Create your first workflow to automate tasks, connect tools, and streamline processes."
            action={{
              label: 'New workflow',
              onClick: () => setModalOpen(true),
            }}
          />
        )}

        {!isLoading && !error && workflows.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workflows.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <CreateWorkflowModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        loading={createMutation.isPending}
      />
    </>
  );
}
