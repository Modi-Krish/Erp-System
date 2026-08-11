import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'emerald' | 'amber' | 'rose' | 'slate' | 'new-lead' | 'returning' | 'priority' | 'follow-up';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  className = '',
}) => {
  const variantStyles = {
    primary: 'bg-[var(--ln-info-bg)] text-[var(--ln-info)]', // Blue
    secondary: 'bg-gray-100 text-gray-700', // Gray
    tertiary: 'bg-indigo-100 text-indigo-700', // Indigo
    emerald: 'bg-[var(--ln-success-bg)] text-[var(--ln-success)]', // Green
    amber: 'bg-[var(--ln-warning-bg)] text-[var(--ln-warning)]', // Yellow
    rose: 'bg-[var(--ln-danger-bg)] text-[var(--ln-danger)]', // Red
    slate: 'bg-slate-100 text-slate-700',
    'new-lead': 'bg-[var(--ln-success-bg)] text-[var(--ln-success)]',
    'returning': 'bg-[var(--ln-info-bg)] text-[var(--ln-info)]',
    'priority': 'bg-[var(--ln-sidebar)] text-white',
    'follow-up': 'bg-[var(--ln-warning-bg)] text-[var(--ln-warning)]',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md ${variantStyles[variant]} ${sizeStyles[size]} transition-colors ${className}`}
    >
      {children}
    </span>
  );
};
