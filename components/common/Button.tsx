/**
 * Reusable button component with keyboard accessibility
 * Supports multiple variants and sizes
 * Includes visible focus indicators for keyboard navigation
 */

'use client';

import React, { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    children: ReactNode;
}

/**
 * Button component with multiple variants and sizes
 * All variants include visible focus indicators for accessibility
 * @param variant - Button style variant
 * @param size - Button size
 * @param fullWidth - Whether button should take full width
 * @param children - Button content
 * @param props - Standard HTML button attributes
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ variant = 'primary', size = 'md', fullWidth = false, children, className, ...props }, ref) => {
        const baseStyles =
            'inline-flex items-center justify-center font-medium transition-colors rounded focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed';

        const variantStyles = {
            primary: 'bg-accent hover:bg-red-700 text-white focus:ring-accent',
            secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-900 focus:ring-slate-500 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-100',
            danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
            ghost: 'hover:bg-slate-100 text-slate-900 focus:ring-slate-500 dark:hover:bg-slate-800 dark:text-slate-100',
        };

        const sizeStyles = {
            sm: 'px-2 py-1 text-sm',
            md: 'px-4 py-2 text-base',
            lg: 'px-6 py-3 text-lg',
        };

        const widthStyles = fullWidth ? 'w-full' : '';

        const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyles} ${className || ''}`;

        return (
            <button ref={ref} className={combinedClassName} {...props}>
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';
