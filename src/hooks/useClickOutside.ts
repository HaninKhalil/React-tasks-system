import { useEffect, useRef } from 'react';

export function useClickOutside<T extends HTMLElement>(
    onClickOutside: () => void,
    enabled: boolean = true
) {
    const ref = useRef<T>(null);

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                onClickOutside();
            }
        }
        if (enabled) document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [enabled, onClickOutside]);

    return ref;
}