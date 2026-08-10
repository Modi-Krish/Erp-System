import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'emerald' | 'amber' | 'rose' | 'slate';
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
    primary: 'bg-[#EADDFF] text-[#21005D] font-medium border border-[#6750A4]/20',
    secondary: 'bg-[#E8DEF8] text-[#1D192B] font-medium',
    tertiary: 'bg-[#FFD8E4] text-[#31111D] font-medium',
    emerald: 'bg-[#E6F4EA] text-[#137333] font-medium border border-[#34A853]/20',
    amber: 'bg-[#FEF7E0] text-[#B06000] font-medium border border-[#FBBC04]/20',
    rose: 'bg-[#FCE8E6] text-[#C5221F] font-medium border border-[#EA4335]/20',
    slate: 'bg-[#E7E0EC] text-[#49454F] font-medium',
  };

  const sizeStyles = {
    sm: 'px-2.5 py-0.5 text-[11px]',
    md: 'px-3 py-1 text-xs font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full ${variantStyles[variant]} ${sizeStyles[size]} tracking-wide transition-all duration-200 ${className}`}
    >
      {children}
    </span>
  );
};
