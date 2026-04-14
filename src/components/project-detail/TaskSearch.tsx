import { Search, X } from 'lucide-react';
import styles from '../../styles/project-detail/TaskSearch.module.css';

interface TaskSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function TaskSearch({ searchQuery, onSearchChange }: TaskSearchProps) {
  return (
    <div className={styles.searchContainer}>
      <Search size={16} className={styles.searchIcon} />
      <input
        type="text"
        className={styles.searchInput}
        placeholder="Search tasks..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      {searchQuery && (
        <button
          type="button"
          className={styles.clearBtn}
          onClick={() => onSearchChange('')}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}