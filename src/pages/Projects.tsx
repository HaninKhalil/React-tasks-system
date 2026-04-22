import { useState } from 'react';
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

  const [panelOpen, setPanelOpen] = useState(false);

  if (isLoading) return <PageLoader message="Loading projects..." />;

  function handleSelectProject(id: string | null) {
    setSelectedProjectId(id);
    // On small screens open the right panel as an overlay
    if (id && window.innerWidth <= 1200) {
      setPanelOpen(true);
    }
  }

  const rightPanel = user?.role === 'instructor'
    ? <InstructorSpotlight project={selectedProject} />
    : <TasksSidebar
      groupedTasks={groupedTasks}
      totalCount={filteredTasks.length}
      taskFilter={taskFilter}
      onTaskFilter={setTaskFilter}
    />;

  return (
    <div className={styles.page}>

      {/*  Backdrop (mobile only) */}
      {panelOpen && (
        <div className={styles.drawerBackdrop} onClick={() => setPanelOpen(false)} />
      )}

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

        <ProjectsGrid
          projects={filteredProjects}
          viewMode={viewMode}
          sortMode={sortMode}
          projectStatusView={projectStatusView}
          isInstructor={user?.role === 'instructor'}
          onViewMode={setViewMode}
          onSortMode={setSortMode}
          onProjectStatusView={setProjectStatusView}
          selectedProjectId={selectedProject?.id ?? null}
          onSelectProject={handleSelectProject}
        />

        <div className="animate-slide-right delay-2">
          {rightPanel}
        </div>

      </div>

      {/*  Mobile drawer : direct child of .page (no transform ancestor)  */}
      <div className={`${styles.drawer} ${panelOpen ? styles.drawerOpen : ''}`}>
        <div className={styles.drawerHeader}>
          <button className={styles.drawerBackBtn} onClick={() => setPanelOpen(false)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back
          </button>
          <span className={styles.drawerTitle}>
            {user?.role === 'instructor' ? 'Project spotlight' : 'My tasks'}
          </span>
        </div>
        {rightPanel}
      </div>

    </div>
  );
}
