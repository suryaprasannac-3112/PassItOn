import React from 'react';

const variants = {
  primary: 'bg-blue-700 text-white hover:bg-blue-800 border-transparent active:bg-blue-900',
  secondary: 'bg-slate-800 text-white hover:bg-slate-900 border-transparent active:bg-slate-950',
  outline: 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 border-transparent active:bg-red-800',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200 border-transparent',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs font-medium',
  md: 'px-4 py-2 text-sm font-medium',
  lg: 'px-5 py-2.5 text-base font-medium',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center border rounded-md transition-colors duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v8H4z"
          ></path>
        </svg>
      )}
      {children}
    </button>
  );
}
