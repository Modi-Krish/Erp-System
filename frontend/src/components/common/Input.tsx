import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon: Icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="block text-xs font-semibold text-[#49454F] uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="w-5 h-5 absolute left-3.5 top-3.5 text-[#49454F] pointer-events-none" />
          )}
          <input
            ref={ref}
            className={`w-full ${
              Icon ? 'pl-11' : 'px-4'
            } py-3 text-sm text-[#1C1B1F] bg-[#E7E0EC] rounded-t-xl rounded-b-none border-b-2 ${
              error ? 'border-[#C5221F]' : 'border-[#79747E] focus:border-[#6750A4]'
            } focus:bg-[#ECE6F0] focus:outline-none transition-colors duration-200 placeholder:text-[#49454F]/60 ${className}`}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-[11px] font-medium text-[#C5221F]">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-[#49454F]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
