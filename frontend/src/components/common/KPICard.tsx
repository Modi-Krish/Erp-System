import React from 'react';

interface KPICardProps {
  title: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  color?: 'primary' | 'secondary' | 'tertiary' | 'emerald' | 'amber' | 'sky';
  subtitle?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  icon: Icon,
  color = 'primary',
  subtitle,
}) => {
  const colorStyles = {
    primary: {
      bg: 'bg-[#EADDFF]',
      text: 'text-[#21005D]',
      iconColor: 'text-[#6750A4]',
    },
    secondary: {
      bg: 'bg-[#E8DEF8]',
      text: 'text-[#1D192B]',
      iconColor: 'text-[#625B71]',
    },
    tertiary: {
      bg: 'bg-[#FFD8E4]',
      text: 'text-[#31111D]',
      iconColor: 'text-[#7D5260]',
    },
    emerald: {
      bg: 'bg-[#E6F4EA]',
      text: 'text-[#137333]',
      iconColor: 'text-[#137333]',
    },
    amber: {
      bg: 'bg-[#FEF7E0]',
      text: 'text-[#B06000]',
      iconColor: 'text-[#B06000]',
    },
    sky: {
      bg: 'bg-[#E8F0FE]',
      text: 'text-[#1A73E8]',
      iconColor: 'text-[#1A73E8]',
    },
  };

  const style = colorStyles[color];

  return (
    <div className="p-6 rounded-[24px] bg-[#F3EDF7] border border-[#E7E0EC] shadow-sm hover:shadow-md hover:-translate-y-1 hover:scale-[1.01] transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#49454F]">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#1C1B1F] tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-[#49454F] font-medium">{subtitle}</p>
          )}
        </div>
        <div
          className={`p-3.5 rounded-2xl ${style.bg} ${style.iconColor} group-hover:scale-110 transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]`}
        >
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
