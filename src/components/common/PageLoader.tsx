import React from 'react';

interface PageLoaderProps {
    variant?: 'page' | 'inline';
    message?: string;
}

/**
 * A centralized loading component that ensures visual consistency across the application.
 * Uses standard CSS tokens from globals.css.
 */
export default function PageLoader({ variant = 'page', message }: PageLoaderProps) {
    if (variant === 'inline') {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '1rem' }}>
                <div className="loading-spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
                {message && <span style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>{message}</span>}
            </div>
        );
    }

    return (
        <div className="loading-page animate-fade-in">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                <div className="loading-spinner" />
                {message && (
                    <p style={{ 
                        fontSize: '15px', 
                        color: 'var(--color-text-secondary)', 
                        fontWeight: 500,
                        fontFamily: 'var(--font-body)'
                    }}>
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
}
