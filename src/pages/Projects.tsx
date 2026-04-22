import { Search } from 'lucide-react';
import { useProjectsPage } from '../hooks/useProjectsPage';
import ProjectsGrid from '../components/projects/ProjectsGrid';
import TasksSidebar from '../components/projects/TasksSidebar';
import styles from '../styles/Projects.module.css';
import InstructorSpotlight from '../components/projects/InstructorSpotlight';
import PageLoader from '../components/common/PageLoader';


export default function Projects() {
  const {
    user, isLoading,
    filteredProjects,
    filteredTasks, groupedTasks,
    search, setSearch,
    viewMode, setViewMode,
    sortMode, setSortMode,
    projectStatusView, setProjectStatusView,
    taskFilter, setTaskFilter,
    selectedProject, setSelectedProjectId,
  } = useProjectsPage();

  if (isLoading) return <PageLoader message="Loading projects..." />;

  return (
    <div className={styles.page}>
      <div className={`${styles.ph} animate-fade-up`}>
        <div>
          <h1>Projects overview</h1>
        </div>
        <div className={styles.phRight}>
          <div className={styles.searchBox}>
            <Search size={14} color="var(--color-text-secondary)" />
            <input
              className={styles.searchInput}
              placeholder="Search projects…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className={`${styles.layout} animate-fade-up delay-1`}>
        <ProjectsGrid projects={filteredProjects} viewMode={viewMode} sortMode={sortMode} projectStatusView={projectStatusView} isInstructor={user?.role === 'instructor'} onViewMode={setViewMode} onSortMode={setSortMode} onProjectStatusView={setProjectStatusView} selectedProjectId={selectedProject?.id ?? null} onSelectProject={setSelectedProjectId} />
        <div className="animate-slide-right delay-2">
          {user?.role === 'instructor'
            ? <InstructorSpotlight project={selectedProject} />
            : <TasksSidebar
              groupedTasks={groupedTasks}
              totalCount={filteredTasks.length}
              taskFilter={taskFilter}
              onTaskFilter={setTaskFilter}
            />
          }
        </div>
      </div>
    </div>
  );
}
