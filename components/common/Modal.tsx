/**
 * Modal dialog component with focus trap and keyboard support
 * Prevents interaction with background when modal is open
 * Supports Escape key to close
 */

'use client';

import React, { ReactNode, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    closeOnEscape?: boolean;
    closeOnBackdropClick?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

/**
 * Modal component with focus management and keyboard support
 * Uses a focus trap to keep keyboard navigation within the modal
 * @param isOpen - Whether modal is visible
 * @param onClose - Callback when modal should close
 * @param title - Modal title
 * @param children - Modal content
 * @param closeOnEscape - Close modal on Escape key (default true)
 * @param closeOnBackdropClick - Close modal on backdrop click (default true)
 * @param size - Modal size
 */
export function Modal({
    isOpen,
    onClose,
    title,
    children,
    closeOnEscape = true,
    closeOnBackdropClick = true,
    size = 'md',
}: ModalProps) {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<Element | null>(null);

    // Set up focus trap and keyboard handling
    useEffect(() => {
        if (!isOpen) return;

        // Store currently focused element to restore later
        previousActiveElement.current = document.activeElement;

        // Focus modal on open
        if (modalRef.current) {
            const focusableElements = modalRef.current.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const firstElement = focusableElements[0] as HTMLElement;
            if (firstElement) {
                firstElement.focus();
            }
        }

        const handleKeyDown = (e: KeyboardEvent) => {
            // Close on Escape
            if (closeOnEscape && e.key === 'Escape') {
                onClose();
                return;
            }

            // Focus trap: keep Tab within modal
            if (e.key === 'Tab' && modalRef.current) {
                const focusableElements = Array.from(
                    modalRef.current.querySelectorAll(
                        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                    )
                ) as HTMLElement[];

                if (focusableElements.length === 0) return;

                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                const activeElement = document.activeElement;

                if (e.shiftKey) {
                    // Shift+Tab
                    if (activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    // Tab
                    if (activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        // Prevent scrolling of background
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = originalOverflow;

            // Restore focus to previous element
            if (previousActiveElement.current && previousActiveElement.current instanceof HTMLElement) {
                previousActiveElement.current.focus();
            }
        };
    }, [isOpen, onClose, closeOnEscape]);

    if (!isOpen) return null;

    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
            onClose();
        }
    };

    return createPortal(
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={handleBackdropClick}
        >
            <div
                ref={modalRef}
                className={`
          bg-white dark:bg-slate-800 rounded-lg shadow-xl
          w-full ${sizeClasses[size]}
          max-h-[90vh] overflow-y-auto
          focus:outline-none
        `}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? 'modal-title' : undefined}
            >
                {title && (
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
                        <h2 id="modal-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {title}
                        </h2>
                    </div>
                )}
                <div className="px-6 py-4">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}
