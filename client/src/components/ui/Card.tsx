import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  hoverable = false,
  className = '',
  children,
  ...rest
}) => (
  <div
    className={`surface-card ${paddingMap[padding]} ${
      hoverable
        ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft hover:border-indigo-200 dark:hover:border-indigo-900/70'
        : ''
    } ${className}`}
    {...rest}
  >
    {children}
  </div>
);

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  dotColor?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  dotColor,
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${className}`}
  >
    {dotColor && (
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
    )}
    {children}
  </span>
);

interface ProgressBarProps {
  value: number;
  max?: number;
  colorClass?: string;
  heightClass?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  colorClass = 'bg-gradient-to-r from-indigo-500 to-violet-500',
  heightClass = 'h-2',
  showLabel = false,
}) => {
  const pct = Math.min(100, Math.max(0, max > 0 ? Math.round((value / max) * 100) : 0));
  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className={`flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className={`${heightClass} rounded-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums w-9 text-right">
          {pct}%
        </span>
      )}
    </div>
  );
};
