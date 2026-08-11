import React from 'react';

interface KPICardProps {
  title: string;
  value: number | string;
  icon?: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'secondary' | 'tertiary' | 'emerald' | 'amber' | 'sky';
  subtitle?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
}) => {
  return (
    <div className="p-6 ln-card flex flex-col justify-between h-full">
      <h3 className="text-sm font-medium text-[var(--ln-text-primary)] mb-4">{title}</h3>
      <div className="flex items-end justify-between">
        <p className="text-[40px] leading-none font-medium text-[var(--ln-text-primary)]">
          {value}
        </p>
        {subtitle && (
          <div className="bg-[var(--ln-success-bg)] text-[var(--ln-success)] px-2 py-1 rounded text-[11px] font-bold">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
