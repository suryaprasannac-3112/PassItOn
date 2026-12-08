import React, { useId } from 'react';

export default function Select({
  label,
  id: customId,
  name,
  value,
  onChange,
  options = [],
  required = false,
  error,
  helperText,
  disabled = false,
  className = '',
  placeholder = 'Select an option',
  ...props
}) {
  const autoId = useId();
  const selectId = customId || autoId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const ariaDescribedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-slate-700 flex items-center gap-1">
          {label}
          {required && (
            <span className="text-red-600 font-semibold" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={ariaDescribedBy}
        className={`
          w-full px-3 py-2 text-sm text-slate-900 bg-white border rounded-md shadow-sm transition-colors
          focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600
          disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed
          ${error ? 'border-red-500 focus:border-red-600 focus:ring-red-600' : 'border-slate-300'}
        `}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
