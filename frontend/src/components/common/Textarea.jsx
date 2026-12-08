import React, { useId } from 'react';

export default function Textarea({
  label,
  id: customId,
  name,
  value,
  onChange,
  placeholder,
  rows = 4,
  required = false,
  error,
  helperText,
  disabled = false,
  className = '',
  ...props
}) {
  const autoId = useId();
  const textareaId = customId || autoId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  const ariaDescribedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-slate-700 flex items-center gap-1">
          {label}
          {required && (
            <span className="text-red-600 font-semibold" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={textareaId}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={ariaDescribedBy}
        className={`
          w-full px-3 py-2 text-sm text-slate-900 bg-white border rounded-md shadow-sm transition-colors
          placeholder:text-slate-400
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed
          ${error ? 'border-red-500 focus:border-red-600 focus:ring-red-600' : 'border-slate-300'}
        `}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs font-medium text-red-600 mt-0.5" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-slate-500 mt-0.5">
          {helperText}
        </p>
      )}
    </div>
  );
}
