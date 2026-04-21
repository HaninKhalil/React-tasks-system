import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useProjectDetailData, groupByWeek } from '../hooks/useProjectDetailData';
import styles from '../styles/project-detail/ProjectDetail.module.css';
import ProjectHero from '../components/project-detail/ProjectHero';
import MemberFilter from '../components/project-detail/MemberFilter';
import TaskSearch from '../components/project-detail/TaskSearch';
import TaskTimeline from '../components/project-detail/TaskTimeline';
import TeamSidebar from '../components/project-detail/TeamSidebar';
import PageLoader from '../components/common/PageLoader';
import BackButton from '../components/common/BackButton';


export default function ProjectDetail() {
  const { id } = useParams();
  const {
    loading, errorMsg, project, teamMembers, selectedMemberId,
    setSelectedMemberId, canManage, isLeader, tasks, filteredTasks,
    done, total, pct, overdue, user
  } = useProjectDetailData(id);

  const timelineRef = useScrollReveal();
  const sidebarRef = useScrollReveal();
  const [searchQuery, setSearchQuery] = useState('');

  const searchedTasks = useMemo(() => {
    if (!searchQuery.trim()) return filteredTasks;
    const q = searchQuery.toLowerCase();
    return filteredTasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.assigneeName.toLowerCase().includes(q)
    );
  }, [filteredTasks, searchQuery]);

  const searchedGrouped = useMemo(
    () => groupByWeek(searchedTasks),
    [searchedTasks]
  );

  if (loading) return <PageLoader message="Capturing project timeline..." />;

  if (errorMsg) return (
    <div className={styles.page}>
      <p className="form-error">{errorMsg}</p>
      <Link to="/projects" className="link">Back to projects</Link>
    </div>
  );

  if (!project) return null;

  return (
    <div className={styles.page}>

      <div className={`${styles.backRow} animate-slide-left`}>
        <BackButton to="/projects" label="Projects" style={{ marginBottom: 0 }} />
      </div>

      <div className="animate-fade-up delay-1">
        <ProjectHero
          projectName={project.name}
          description={project.description}
          total={total}
          done={done}
          overdue={overdue}
          pct={pct}
          isLeader={isLeader}
          projectId={project.id}
        />
      </div>

      <div className={styles.layout}>

        <div className={`${styles.mainCol} animate-fade-up delay-2`}>
          <TaskSearch
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <MemberFilter
            teamMembers={teamMembers}
            selectedMemberId={selectedMemberId}
            onSelectMember={setSelectedMemberId}
            canFilter={user?.role === 'instructor' || isLeader}
          />

          <div ref={timelineRef}>
            <TaskTimeline
              grouped={searchedGrouped}
              filteredTasks={searchedTasks}
              selectedMemberId={selectedMemberId}
            />
          </div>
        </div>

        <div ref={sidebarRef}>
          <TeamSidebar
            teamMembers={teamMembers}
            tasks={tasks}
            selectedMemberId={selectedMemberId}
            onSelectMember={setSelectedMemberId}
            canManage={canManage}
            isLeader={isLeader}
            projectId={project.id}
            projectName={project.name}
            userRole={user?.role}
          />
        </div>

      </div>

    </div>
  );
}