import React from 'react';
import { PageHeader } from '../components/UI/PageHeader';
import { SectionCard } from '../components/UI/SectionCard';

const Settings: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader title="Settings" subtitle="Account and workspace preferences." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard step={1} title="Profile" description="Your name and email.">
          <p className="text-sm text-slate-500 dark:text-slate-400">Managed via demo login. Full settings coming soon.</p>
        </SectionCard>
        <SectionCard step={2} title="Organization" description="Workspace defaults.">
          <p className="text-sm text-slate-500 dark:text-slate-400">Organization settings placeholder.</p>
        </SectionCard>
      </div>
    </div>
  );
};

export default Settings;
