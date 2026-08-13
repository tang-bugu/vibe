import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps): React.ReactElement {
  const baseClasses = 'font-bold rounded-full transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 active:scale-95';

  const variantClasses = {
    primary: 'bg-[#1D9BF0] text-white hover:bg-[#1A8CD8] disabled:opacity-50 disabled:cursor-not-allowed',
    secondary: 'border border-[#2F3336] text-[#E7E9EA] hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed',
    ghost: 'bg-transparent text-[#E7E9EA] hover:bg-white/5 disabled:opacity-50',
    danger: 'bg-[#F4212E] text-white hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed',
  };

  const sizeClasses = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-5 py-2 text-base',
    lg: 'px-8 py-3 text-lg',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
