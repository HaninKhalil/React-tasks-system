import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

interface BackButtonProps {
    to?: string;
    label?: string;
    onClick?: () => void;
    className?: string;
    style?: React.CSSProperties;
}

/**
 * A centralized back navigation component.
 * Uses ChevronLeft and matches the system's "Premium" design tokens.
 */
export default function BackButton({ to, label = 'Back', onClick, className = '', style }: BackButtonProps) {
    const navigate = useNavigate();

    const handleBack = () => {
        if (onClick) {
            onClick();
            return;
        }

        if (to) {
            navigate(to);
            return;
        }

        // Standard behavior: navigate back, or go to board as fallback
        if (window.history.length > 2) {
            navigate(-1);
        } else {
            navigate('/board');
        }
    };

    return (
        <button
            onClick={handleBack}
            className={`btn btn-secondary ${className}`}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                fontSize: '14px',
                fontWeight: 600,
                border: '1px solid var(--color-gray-soft)',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: '1.5rem',
                ...style
            }}
        >
            <ChevronLeft size={16} />
            {label}
        </button>
    );
}
