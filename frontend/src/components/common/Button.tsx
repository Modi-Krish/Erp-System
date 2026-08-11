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
    filled: 'bg-[var(--ln-accent)] text-white hover:bg-[var(--ln-accent-hover)] shadow-sm',
    tonal: 'bg-[var(--ln-accent-light)] text-[var(--ln-accent)] hover:bg-indigo-100',
    outlined: 'border border-[var(--ln-border)] text-[var(--ln-text-primary)] hover:bg-gray-50',
    text: 'text-[var(--ln-accent)] hover:bg-[var(--ln-accent-light)]',
    fab: 'bg-[var(--ln-accent)] text-white rounded-xl shadow-md hover:shadow-lg',
  };

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm font-medium',
    lg: 'h-12 px-6 text-base font-medium',
  };

  const shapeStyle = variant === 'fab' ? 'rounded-xl' : 'rounded-lg';

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center space-x-2 ${shapeStyle} ${
        variantStyles[variant]
      } ${sizeStyles[size]} ${
        fullWidth ? 'w-full' : ''
      } transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[var(--ln-accent)]/20 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
      <span>{children}</span>
    </button>
  );
};
