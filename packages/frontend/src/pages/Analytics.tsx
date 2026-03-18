import React from 'react';
import { PageHeader } from '../components/UI/PageHeader';
import { SectionCard } from '../components/UI/SectionCard';

const Analytics: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader title="Analytics" subtitle="Workflow performance and trends." />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <SectionCard step={1} title="Throughput" description="Executions over time.">
          <p className="text-sm text-slate-500 dark:text-slate-400">Charts will connect to execution data.</p>
        </SectionCard>
        <SectionCard step={2} title="Errors & duration" description="Reliability metrics.">
          <p className="text-sm text-slate-500 dark:text-slate-400">Placeholder for failure rates and p95 duration.</p>
        </SectionCard>
      </div>
    </div>
  );
};

export default Analytics;
