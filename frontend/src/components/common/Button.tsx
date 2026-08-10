import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'fab';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'filled',
  size = 'md',
  children,
  icon: Icon,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const variantStyles = {
    filled: 'bg-[#6750A4] text-white hover:bg-[#6750A4]/90 active:bg-[#6750A4]/80 shadow-sm hover:shadow-md',
    tonal: 'bg-[#E8DEF8] text-[#1D192B] hover:bg-[#E8DEF8]/80 active:bg-[#E8DEF8]/70 font-semibold',
    outlined: 'border border-[#79747E] text-[#6750A4] hover:bg-[#6750A4]/10 active:bg-[#6750A4]/20',
    text: 'text-[#6750A4] hover:bg-[#6750A4]/10 active:bg-[#6750A4]/20',
    fab: 'bg-[#7D5260] text-white rounded-2xl shadow-md hover:shadow-xl hover:scale-105 active:scale-95',
  };

  const sizeStyles = {
    sm: 'h-8 px-4 text-xs',
    md: 'h-10 px-6 text-xs font-medium tracking-wide',
    lg: 'h-12 px-8 text-sm font-medium tracking-wide',
  };

  const shapeStyle = variant === 'fab' ? 'rounded-2xl' : 'rounded-full';

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center space-x-2 ${shapeStyle} ${
        variantStyles[variant]
      } ${sizeStyles[size]} ${
        fullWidth ? 'w-full' : ''
      } transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 focus-visible:ring-2 focus-visible:ring-[#6750A4] focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
      <span>{children}</span>
    </button>
  );
};
