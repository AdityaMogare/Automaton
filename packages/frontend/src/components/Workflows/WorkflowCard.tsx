import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import { EllipsisVerticalIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Card } from '../UI/Card';
import { Workflow } from '../../types';

interface WorkflowCardProps {
  workflow: Workflow;
  onDelete: (id: string) => void;
}

const statusStyles: Record<string, string> = {
  active:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  draft:
    'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  archived:
    'bg-slate-500/10 text-slate-600 dark:text-slate-400',
};

export function WorkflowCard({ workflow, onDelete }: WorkflowCardProps) {
  const statusStyle = statusStyles[workflow.status] || statusStyles.draft;
  const nodeCount = Array.isArray(workflow.nodes) ? workflow.nodes.length : 0;

  return (
    <Card hover padding="none" className="group overflow-hidden">
      <Link to={`/workflows/${workflow.id}`} className="block p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
              {workflow.name}
            </h3>
            {workflow.description ? (
              <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                {workflow.description}
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                No description
              </p>
            )}
          </div>
          <Menu as="div" className="relative flex-shrink-0">
            <Menu.Button
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all duration-200 hover:bg-slate-100 hover:text-slate-600 group-hover:opacity-100 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              onClick={(e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); }}
            >
              <EllipsisVerticalIcon className="h-5 w-5" />
            </Menu.Button>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="transition ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Menu.Items className="absolute right-0 top-full z-10 mt-1 w-48 origin-top-right rounded-xl border border-slate-200 bg-white py-1 shadow-lg focus:outline-none dark:border-slate-800 dark:bg-slate-900">
                <Menu.Item>
                  {({ active }) => (
                    <Link
                      to={`/workflows/${workflow.id}`}
                      className={`flex items-center gap-2 px-4 py-2 text-sm ${
                        active ? 'bg-slate-50 dark:bg-slate-800' : ''
                      } text-slate-700 dark:text-slate-300`}
                    >
                      <PencilIcon className="h-4 w-4" />
                      Edit
                    </Link>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      type="button"
                      onClick={() => onDelete(workflow.id)}
                      className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm ${
                        active ? 'bg-red-50 dark:bg-red-900/20' : ''
                      } text-red-600 dark:text-red-400`}
                    >
                      <TrashIcon className="h-4 w-4" />
                      Delete
                    </button>
                  )}
                </Menu.Item>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span
            className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-medium ${statusStyle}`}
          >
            {workflow.status}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {nodeCount} node{nodeCount !== 1 ? 's' : ''}
          </span>
        </div>
      </Link>
    </Card>
  );
}
