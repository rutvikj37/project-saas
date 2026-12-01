import React from 'react';
import { cn } from '../../lib/utils';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm',
    navy: 'bg-[#14213D] text-white hover:bg-[#0F172A] shadow-sm',
    violet: 'bg-[#7C3AED] text-white hover:bg-[#6D28D9] shadow-sm',
    outline: 'border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]',
    ghost: 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
    success: 'bg-[#16A34A] text-white hover:bg-[#15803D]',
  };
  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-xl',
    lg: 'h-12 px-6 text-base rounded-xl',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0]',
    blue: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    violet: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]',
    navy: 'bg-[#14213D] text-white border-[#14213D]',
    success: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={cn('rounded-[14px] border border-[#E2E8F0] bg-white shadow-card', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export const Input = React.forwardRef(function Input({ label, error, className = '', ...props }, ref) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-[#334155] mb-1.5">{label}</label>}
      <input
        ref={ref}
        className={cn(
          'w-full h-10 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 disabled:bg-[#F8FAFC]',
          error && 'border-[#DC2626] focus:border-[#DC2626]',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
});

export const Select = React.forwardRef(function Select({ label, error, children, className = '', ...props }, ref) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-[#334155] mb-1.5">{label}</label>}
      <select
        ref={ref}
        className={cn(
          'w-full h-10 rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15',
          error && 'border-[#DC2626]',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
});

export const Textarea = React.forwardRef(function Textarea({ label, error, className = '', rows = 4, ...props }, ref) {
  return (
    <div className="w-full">
      {label && <label className="block text-xs font-semibold text-[#334155] mb-1.5">{label}</label>}
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          'w-full rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15',
          error && 'border-[#DC2626]',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
});

export function Tabs({ tabs, activeTab, onChange, className = '' }) {
  return (
    <div className={cn('flex flex-wrap gap-1.5 border-b border-[#E2E8F0] pb-2', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors',
            activeTab === tab.id
              ? 'bg-[#14213D] text-white'
              : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
