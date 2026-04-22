import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { getAllTeams } from '../services/teamService';
import { createProject } from '../services/projectService';

export interface Team {
  id: string;
  name: string;
}

export function useCreateProjectData() {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamSearch, setTeamSearch] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    selectedTeamId: '',
    due_date: '',
  });

  useEffect(() => {
    async function loadData() {
      if (!user || user.role !== 'instructor') {
        setIsLoading(false);
        return;
      }
      try {
        const teamsRes = await getAllTeams();
        setTeams((teamsRes as Team[]) ?? []);
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!user || user.role !== 'instructor') {
      setError('Only instructors can create projects');
      return;
    }
    if (!formData.name.trim()) {
      setError('Project name is required');
      return;
    }
    if (!formData.selectedTeamId) {
      setError('Please select a team');
      return;
    }
    if (!formData.due_date) {
      setError('Project due date is required');
      return;
    }

    setIsCreating(true);
    setError(null);
    setSuccess(null);

    try {
      const data = await createProject({
        name: formData.name,
        description: formData.description || undefined,
        team_id: formData.selectedTeamId,
        created_by: user.id,
        due_date: formData.due_date,
      });

      if (data) {
        setSuccess('Project successfully created! Redirecting...');
        setTimeout(() => {
          navigate('/projects');
        }, 1500);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(`Failed to create project: ${errorMsg}`);
    } finally {
      setIsCreating(false);
    }
  }

  const filteredTeams = teams.filter(t =>
    t.name.toLowerCase().includes(teamSearch.toLowerCase())
  );

  return {
    teams,
    filteredTeams,
    teamSearch,
    setTeamSearch,
    isDropdownOpen,
    setIsDropdownOpen,
    isLoading,
    error,
    success,
    isCreating,
    formData,
    setFormData,
    handleSubmit,
    user
  };
}
