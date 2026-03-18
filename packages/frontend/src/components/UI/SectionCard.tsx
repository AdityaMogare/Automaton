import React from 'react';

type SectionCardProps = {
  title: string;
  description?: string;
  step?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'muted';
  /** Remove inner padding (e.g. for full-bleed canvas). */
  noPadding?: boolean;
};

/**
 * Bordered region with a clear heading so pages don’t read as one long stack.
 */
export function SectionCard({
  title,
  description,
  step,
  action,
  children,
  className = '',
  variant = 'default',
  noPadding = false,
}: SectionCardProps) {
  const base =
    variant === 'muted'
      ? 'glass opacity-90 backdrop-blur-sm shadow-sm'
      : 'glass shadow-lg';
  return (
    <section
      className={`rounded-2xl border ${base} overflow-hidden ${className}`}
      aria-labelledby={step != null ? `section-step-${step}` : undefined}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5 dark:border-slate-800">
        <div className="min-w-0">
          <h2
            id={step != null ? `section-step-${step}` : undefined}
            className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"
          >
            {step != null && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {step}
              </span>
            )}
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={noPadding ? '' : 'p-4 sm:p-5'}>{children}</div>
    </section>
  );
}
