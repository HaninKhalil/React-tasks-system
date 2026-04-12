import styles from '../../styles/Board.module.css';
import type { FilterKey } from '../../hooks/useBoardData';

interface Props {
    filterOptions: { key: FilterKey; label: string; count: number }[];
    filterType: FilterKey;
    setFilterType: (key: FilterKey) => void;
    
    projectOptions: { id: string; name: string }[];
    selectedProject: string;
    setSelectedProject: (val: string) => void;
    
    selectedStatus: string;
    setSelectedStatus: (val: string) => void;
}

export default function BoardFilter({
    filterOptions, filterType, setFilterType,
    projectOptions, selectedProject, setSelectedProject,
    selectedStatus, setSelectedStatus
}: Props) {
    return (
        <div className={styles.filterRow}>
            {filterOptions.map(filter => (
                <button
                    key={filter.key}
                    onClick={() => setFilterType(filter.key)}
                    className={`${styles.filterBtn} ${filterType === filter.key ? styles.filterBtnActive : ''}`}
                >
                    {filter.label}
                    <span className={styles.filterCount}>({filter.count})</span>
                </button>
            ))}
            
            <select 
                className={styles.filterSelect}
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
            >
                <option value="all">All Projects</option>
                {projectOptions.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                ))}
            </select>

            <select 
                className={styles.filterSelect}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
            >
                <option value="all">All Statuses</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
            </select>
        </div>
    );
}
