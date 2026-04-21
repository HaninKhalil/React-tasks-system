import styles from '../../styles/AdminUsers.module.css';

interface Props {
    search: string;
    setSearch: (v: string) => void;
    filterRole: string;
    setFilterRole: (v: string) => void;
}

export default function UsersToolbar({ search, setSearch, filterRole, setFilterRole }: Props) {
    return (
        <div className={`${styles.toolbar} animate-fade-up delay-1`}>
            <input
                className={styles.search}
                placeholder="Search by name or email…"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
            <div className={styles.roleFilter}>
                {['all', 'student', 'instructor', 'admin'].map(r => (
                    <button
                        key={r}
                        className={`${styles.roleFilterBtn} ${filterRole === r ? styles.roleFilterActive : ''}`}
                        onClick={() => setFilterRole(r)}
                    >
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                ))}
            </div>
        </div>
    );
}
