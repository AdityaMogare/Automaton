import React from 'react';
import { PageHeader } from '../components/UI/PageHeader';
import { SectionCard } from '../components/UI/SectionCard';

const ExecutionHistory: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        title="Executions"
        subtitle="Monitor and manage workflow runs."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <SectionCard
          step={1}
          title="Live runs"
          description="Currently executing workflows will appear here."
          className="lg:col-span-2"
        >
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No live executions. Run a workflow from the designer (status must be <strong>Active</strong>).
          </p>
        </SectionCard>
        <SectionCard step={2} title="Filters" description="Narrow by workflow or date.">
          <p className="text-sm text-slate-500 dark:text-slate-400">Filters coming soon.</p>
        </SectionCard>
      </div>
    </div>
  );
};

export default ExecutionHistory;
