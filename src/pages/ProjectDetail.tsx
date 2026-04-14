import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProjectDetailData } from '../hooks/useProjectDetailData';
import styles from '../styles/project-detail/ProjectDetail.module.css';
import ProjectHero from '../components/project-detail/ProjectHero';
import MemberFilter from '../components/project-detail/MemberFilter';
import TaskSearch from '../components/project-detail/TaskSearch';
import TaskTimeline from '../components/project-detail/TaskTimeline';
import TeamSidebar from '../components/project-detail/TeamSidebar';

export default function ProjectDetail() {
  const { id } = useParams();
  const {
    loading, errorMsg, project, teamMembers, selectedMemberId,
    setSelectedMemberId, canManage, isLeader, tasks, filteredTasks,
    grouped, done, total, pct, overdue, user
  } = useProjectDetailData(id);

  const [searchQuery, setSearchQuery] = useState('');

  // Filter tasks by search query
  const searchedTasks = useMemo(() => {
    if (!searchQuery.trim()) return filteredTasks;
    const query = searchQuery.toLowerCase();
    return filteredTasks.filter(task => 
      task.title.toLowerCase().includes(query) ||
      task.assigneeName.toLowerCase().includes(query)
    );
  }, [filteredTasks, searchQuery]);

  // Re-group tasks after search filter
  const searchedGrouped = useMemo(() => {
    if (!searchQuery.trim()) return grouped;
    
    return grouped
      .map(group => ({
        ...group,
        tasks: group.tasks.filter(task =>
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.assigneeName.toLowerCase().includes(searchQuery.toLowerCase())
        )
      }))
      .filter(group => group.tasks.length > 0);
  }, [grouped, searchQuery]);

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.spinner} />
      </div>
    );
  }

  if (errorMsg) return (
    <div className={styles.page}>
      <p className="form-error">{errorMsg}</p>
      <Link to="/projects" className="link">Back to projects</Link>
    </div>
  );

  if (!project) return null;

  return (
    <div className={styles.page}>

      <div className={styles.backRow}>
        <Link to="/projects" className={styles.backBtn}>
          <ArrowLeft size={14} />
          Projects
        </Link>
      </div>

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

      <div className={styles.layout}>

        <div className={styles.mainCol}>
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

          <TaskTimeline
            grouped={searchedGrouped}
            filteredTasks={searchedTasks}
            selectedMemberId={selectedMemberId}
          />
        </div>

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
  );
}