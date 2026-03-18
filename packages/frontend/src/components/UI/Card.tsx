import React from 'react';
import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  hover = false,
  padding = 'md',
}) => {
  const paddingClass = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  }[padding];

  return (
    <div
      className={clsx(
        'rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 dark:border-slate-800 dark:bg-slate-900',
        paddingClass,
        hover &&
          'hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700 dark:hover:shadow-slate-900/50',
        className
      )}
    >
      {children}
    </div>
  );
};
