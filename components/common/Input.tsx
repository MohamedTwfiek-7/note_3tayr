/**
 * Reusable input component with label and error states
 * Includes visible focus indicators for keyboard accessibility
 */

'use client';

import React, { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    fullWidth?: boolean;
}

/**
 * Input component with label, error states, and focus indicators
 * @param label - Optional label above input
 * @param error - Error message to display below input
 * @param helperText - Helper text to display below input
 * @param fullWidth - Whether input should take full width
 * @param props - Standard HTML input attributes
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, helperText, fullWidth = false, className, ...props }, ref) => {
        const id = props.id || `input-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className={fullWidth ? 'w-full' : ''}>
                {label && (
                    <label htmlFor={id} className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
                        {label}
                        {props.required && <span className="text-red-500">*</span>}
                    </label>
                )}
                <input
                    ref={ref}
                    id={id}
                    className={`
            w-full px-3 py-2 border border-slate-300 rounded-md
            text-slate-900 dark:text-slate-100
            bg-white dark:bg-slate-800
            placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
            transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error ? 'border-red-500 focus:ring-red-500' : ''}
            ${className || ''}
          `}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
                )}
                {helperText && !error && (
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{helperText}</p>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';
