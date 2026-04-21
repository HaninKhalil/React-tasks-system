import styles from '../../styles/AdminRequests.module.css';

interface Props {
    filter: 'pending' | 'approved' | 'rejected' | 'all';
    setFilter: (f: 'pending' | 'approved' | 'rejected' | 'all') => void;
    pendingCount: number;
}

export default function RequestFilterBar({ filter, setFilter, pendingCount }: Props) {
    return (
        <div className={`${styles.filterBar} animate-fade-up delay-2`}>
            {(['pending', 'approved', 'rejected', 'all'] as const).map(f => (
                <button
                    key={f}
                    className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
                    onClick={() => setFilter(f)}
                >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                    {f === 'pending' && pendingCount > 0 && (
                        <span className={styles.pendingDot}>{pendingCount}</span>
                    )}
                </button>
            ))}
        </div>
    );
}
