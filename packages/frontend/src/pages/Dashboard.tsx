import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlayIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ChartBarIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { PageHeader } from '../components/UI/PageHeader';
import { SectionCard } from '../components/UI/SectionCard';

const Dashboard: React.FC = () => {
  const stats = [
    {
      name: 'Total Workflows',
      value: '24',
      change: '+12%',
      changeType: 'positive' as const,
      icon: DocumentTextIcon,
    },
    {
      name: 'Active Executions',
      value: '8',
      change: '+3',
      changeType: 'positive' as const,
      icon: PlayIcon,
    },
    {
      name: 'Successful Runs',
      value: '1,234',
      change: '+8.2%',
      changeType: 'positive' as const,
      icon: CheckCircleIcon,
    },
    {
      name: 'Failed Runs',
      value: '23',
      change: '-12%',
      changeType: 'negative' as const,
      icon: ExclamationTriangleIcon,
    },
  ];

  const recentExecutions = [
    {
      id: '1',
      workflowName: 'Email Notification Workflow',
      status: 'completed' as const,
      duration: '2.3s',
      timestamp: '2 minutes ago',
    },
    {
      id: '2',
      workflowName: 'Data Processing Pipeline',
      status: 'running' as const,
      duration: '1.2s',
      timestamp: '5 minutes ago',
    },
    {
      id: '3',
      workflowName: 'Approval Chain',
      status: 'failed' as const,
      duration: '0.8s',
      timestamp: '10 minutes ago',
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of workflows and recent activity."
      />

      <SectionCard
        step={1}
        title="Overview"
        description="Key metrics at a glance."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.name}
              className="glass p-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.name}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-xs">
                    <span
                      className={
                        stat.changeType === 'positive'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }
                    >
                      {stat.change}
                    </span>
                    <span className="text-slate-500">vs last month</span>
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 shadow-md shadow-indigo-500/20">
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard
          step={2}
          title="Recent executions"
          description="Latest runs across workflows."
          action={
            <Link
              to="/executions"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              View all
            </Link>
          }
        >
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentExecutions.map((execution) => (
              <li key={execution.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      execution.status === 'completed'
                        ? 'bg-emerald-500'
                        : execution.status === 'running'
                          ? 'bg-indigo-500'
                          : 'bg-red-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {execution.workflowName}
                    </p>
                    <p className="text-xs text-slate-500">{execution.timestamp}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
                    {execution.duration}
                  </span>
                  <span
                    className={`text-xs font-medium capitalize ${
                      execution.status === 'completed'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : execution.status === 'running'
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {execution.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard step={3} title="Quick actions" description="Common tasks.">
          <div className="flex flex-col gap-2">
            <Link
              to="/workflows/new"
              className="flex items-center justify-between rounded-xl bg-gradient-to-r from-primary-500 to-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all duration-300"
            >
              <span className="flex items-center gap-2">
                <DocumentTextIcon className="h-5 w-5" />
                Create new workflow
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/sentinel"
              className="flex items-center justify-between glass px-4 py-3 text-sm font-medium text-slate-700 hover:bg-white/40 dark:text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-center gap-2">Open Sentinel (demo)</span>
              <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              to="/analytics"
              className="flex items-center justify-between glass px-4 py-3 text-sm font-medium text-slate-700 hover:bg-white/40 dark:text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-center gap-2">
                <ChartBarIcon className="h-5 w-5" />
                Analytics
              </span>
              <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              to="/executions"
              className="flex items-center justify-between glass px-4 py-3 text-sm font-medium text-slate-700 hover:bg-white/40 dark:text-slate-300 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex items-center gap-2">
                <ClockIcon className="h-5 w-5" />
                Executions
              </span>
              <ArrowRightIcon className="h-4 w-4 text-slate-400" />
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export default Dashboard;
