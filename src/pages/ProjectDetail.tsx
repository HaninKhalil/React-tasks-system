import { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useProjectDetailData, groupByWeek } from '../hooks/useProjectDetailData';
import { updateProjectDueDate, updateProjectStatus } from '../services/projectService';
import { notifyProjectCompleted, notifyProjectDueDateChanged } from '../services/notificationService';
import { TOAST_DURATION } from '../constants/taskDetail';
import styles from '../styles/project-detail/ProjectDetail.module.css';
import Toast from '../components/task-detail/Toast';
import ProjectHero from '../components/project-detail/ProjectHero';
import MemberFilter from '../components/project-detail/MemberFilter';
import TaskSearch from '../components/project-detail/TaskSearch';
import TaskTimeline from '../components/project-detail/TaskTimeline';
import TeamSidebar from '../components/project-detail/TeamSidebar';
import PageLoader from '../components/common/PageLoader';
import BackButton from '../components/common/BackButton';

interface ProjectToast {
  id: string;
  message: string;
  previousStatus: string;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const {
    loading, errorMsg, project, setProject, teamMembers, selectedMemberId,
    setSelectedMemberId, canManage, isLeader, tasks, filteredTasks,
    done, total, pct, overdue, completedAt, user
  } = useProjectDetailData(id);

  const timelineRef = useScrollReveal();
  const sidebarRef = useScrollReveal();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [isUpdatingDueDate, setIsUpdatingDueDate] = useState(false);
  const [toast, setToast] = useState<ProjectToast | null>(null);
  const [completedAtOverride, setCompletedAtOverride] = useState<string | null>(null);

  async function handleMarkComplete() {
    if (!project || !isLeader || !user) return;
    const previousStatus = project.status;
    setIsMarkingComplete(true);
    try {
      const completionTime = new Date().toISOString();
      await updateProjectStatus(project.id, 'completed');
      await notifyProjectCompleted(
        project.team_id,
        user.full_name ?? user.email,
        project.name,
        project.id,
        user.id
      );
      setProject({ ...project, status: 'completed' });
      setCompletedAtOverride(completionTime);
      const toastId = Date.now().toString();
      setToast({ id: toastId, message: 'Project marked as complete', previousStatus });
      setTimeout(() => setToast(prev => prev?.id === toastId ? null : prev), TOAST_DURATION);
    } finally {
      setIsMarkingComplete(false);
    }
  }

  async function handleUndoComplete() {
    if (!toast || !project) return;
    const previousStatus = toast.previousStatus;
    setToast(null);
    setProject({ ...project, status: previousStatus });
    setCompletedAtOverride(null);
    try {
      await updateProjectStatus(project.id, previousStatus);
    } catch {
      setProject({ ...project, status: 'completed' });
    }
  }

  async function handleUpdateDueDate(dueDate: string) {
    if (!project || user?.role !== 'instructor' || !user) return;
    setIsUpdatingDueDate(true);
    try {
      const previousDueDate = project.due_date;
      const updatedProject = await updateProjectDueDate(project.id, dueDate);
      await notifyProjectDueDateChanged(
        project.team_id,
        user.full_name ?? user.email,
        project.name,
        project.id,
        previousDueDate,
        dueDate,
        user.id
      );
      setProject(updatedProject);
    } finally {
      setIsUpdatingDueDate(false);
    }
  }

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

  function isPastDue(dateStr: string | null) {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr);
    due.setHours(0, 0, 0, 0);
    return due < today;
  }

  const isOverdueCompletion =
    project.status === 'completed' &&
    isPastDue(project.due_date) &&
    completedAtOverride === null &&
    completedAt === null;

  return (
    <div className={styles.page}>

      {toast && (
        <Toast
          message={toast.message}
          onUndo={handleUndoComplete}
          onClose={() => setToast(null)}
        />
      )}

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
          canManage={canManage}
          projectId={project.id}
          dueDate={project.due_date}
          completedAt={completedAtOverride ?? completedAt}
          status={project.status}
          isInstructor={user?.role === 'instructor'}
          isOverdueCompletion={isOverdueCompletion}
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
            projectDueDate={project.due_date}
            projectStatus={project.status}
            userRole={user?.role}
            onMarkComplete={handleMarkComplete}
            isMarkingComplete={isMarkingComplete}
            onUpdateDueDate={handleUpdateDueDate}
            isUpdatingDueDate={isUpdatingDueDate}
          />
        </div>

      </div>

    </div>
  );
}
