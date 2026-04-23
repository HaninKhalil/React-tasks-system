import { useState, useEffect, useCallback } from 'react';
import { useAuthContext } from '../context/AuthContext';
import {
    getAllTeams,
    getTeamsByLeader,
    getTeamMembers,
    createTeam as createTeamApi,
    archiveTeam as archiveTeamApi,
    unarchiveTeam as unarchiveTeamApi,
    deleteTeam as deleteTeamApi,
    addTeamMember,
    setTeamLeader,
    removeTeamMember
} from '../services/teamService';
import { getStudents, getUsersByIds } from '../services/userService';
import type { AppUser } from '../types/auth';
import { TOAST_DURATION } from '../constants/taskDetail';

export interface TeamMember extends Pick<AppUser, 'id' | 'full_name' | 'email' | 'avatar'> {
    team_role: string;
}

export interface TeamWithMembers {
    id: string;
    name: string;
    teamMembers: TeamMember[];
    isExpanded: boolean;
    created_at?: string;
    is_archived?: boolean;
}

export interface AllUsers {
    id: string;
    full_name: string | null;
    email: string;
    avatar: string | null;
}

export type TeamViewMode = 'active' | 'archived';

export function useTeamManagementData() {
    const { user, isLeaderOfAny } = useAuthContext();

    const [teams, setTeams] = useState<TeamWithMembers[]>([]);
    const [allUsers, setAllUsers] = useState<AllUsers[]>([]);
    const [selectedUsersForTeam, setSelectedUsersForTeam] = useState<Record<string, string[]>>({});
    const [searchQueries, setSearchQueries] = useState<Record<string, string>>({});
    const [teamSearchQuery, setTeamSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingTeamId, setUpdatingTeamId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
    const [teamViewMode, setTeamViewMode] = useState<TeamViewMode>('active');

    const [newTeamName, setNewTeamName] = useState('');
    const [isCreatingTeam, setIsCreatingTeam] = useState(false);
    const [newTeamSelectedStudents, setNewTeamSelectedStudents] = useState<string[]>([]);
    const [showStudentSelection, setShowStudentSelection] = useState(false);

    const loadTeams = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        setError(null);

        try {
            let teamsList: any[] = [];
            const isInstructor = user.role === 'instructor';
            const archiveFilter = teamViewMode === 'archived' ? 'archived' : 'active';

            if (isInstructor) {
                teamsList = await getAllTeams(archiveFilter);
            } else if (isLeaderOfAny) {
                teamsList = await getTeamsByLeader(user.id, archiveFilter);
            } else {
                setError('You do not have permission to access this page.');
                setIsLoading(false);
                return;
            }

            const teamsWithMembers: TeamWithMembers[] = [];

            for (const team of teamsList) {
                const teamMembersRows = await getTeamMembers(team.id);
                const memberIds = teamMembersRows.map((m: any) => m.user_id);
                const roleMap = new Map(teamMembersRows.map((m: any) => [m.user_id, m.team_role]));

                const userData = memberIds.length > 0 ? await getUsersByIds(memberIds) : [];

                teamsWithMembers.push({
                    id: team.id,
                    name: team.name,
                    teamMembers: (userData as any[]).map(u => ({
                        ...u,
                        team_role: roleMap.get(u.id) ?? 'member',
                    })),
                    isExpanded: false,
                    created_at: team.created_at,
                    is_archived: team.is_archived
                });
            }

            const users = await getStudents();

            setTeams(teamsWithMembers);
            setAllUsers((users as AllUsers[]) ?? []);
        } catch (err: any) {
            setError(err.message || 'Unexpected error loading data.');
        } finally {
            setIsLoading(false);
        }
    }, [user, isLeaderOfAny, teamViewMode]);

    useEffect(() => {
        loadTeams();
    }, [loadTeams]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), TOAST_DURATION);
        return () => clearTimeout(timer);
    }, [toast]);

    function toggleExpandTeam(teamId: string) {
        setTeams(prev =>
            prev.map(t => t.id === teamId ? { ...t, isExpanded: !t.isExpanded } : t)
        );
    }

    async function handleCreateTeam(e: React.FormEvent) {
        e.preventDefault();
        if (!newTeamName.trim() || user?.role !== 'instructor') return;

        // Require at least one student
        if (newTeamSelectedStudents.length === 0) {
            setToast({ message: 'Please select at least one student for the team.', type: 'error' });
            return;
        }

        setIsCreatingTeam(true);

        try {
            const data = await createTeamApi(newTeamName.trim(), user.id, newTeamSelectedStudents);

            if (data) {
                const selectedUsers = allUsers.filter(u => newTeamSelectedStudents.includes(u.id));
                setTeams(prev => [
                    {
                        id: data.id,
                        name: data.name,
                        teamMembers: selectedUsers.map(u => ({ ...u, team_role: 'member' })),
                        isExpanded: true,
                        created_at: data.created_at
                    }, ...prev
                ]);
                setToast({ message: 'Team successfully created.', type: 'success' });
            }
            setNewTeamName('');
            setNewTeamSelectedStudents([]);
        } catch (insertError: any) {
            setToast({ message: `Failed to create team: ${insertError.message}`, type: 'error' });
        } finally {
            setIsCreatingTeam(false);
        }
    }

    async function handleDeleteTeam(teamId: string) {
        if (user?.role !== 'instructor') return;

        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];
        setTeams(prev => prev.filter(t => t.id !== teamId));

        try {
            await archiveTeamApi(teamId);
            setToast({ message: 'Team successfully archived.', type: 'success' });
        } catch (deleteError: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to archive team: ${deleteError.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    async function handleUnarchiveTeam(teamId: string) {
        if (user?.role !== 'instructor') return;

        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];
        setTeams(prev => prev.filter(t => t.id !== teamId));

        try {
            await unarchiveTeamApi(teamId);
            setToast({ message: 'Team successfully unarchived.', type: 'success' });
        } catch (unarchiveError: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to unarchive team: ${unarchiveError.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    async function handlePermanentDeleteTeam(teamId: string) {
        if (user?.role !== 'instructor') return;

        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];
        setTeams(prev => prev.filter(t => t.id !== teamId));

        try {
            await deleteTeamApi(teamId);
            setToast({ message: 'Team permanently deleted.', type: 'success' });
        } catch (deleteError: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to delete team: ${deleteError.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    async function handleAddMembersToTeam(teamId: string) {
        const rawUserIds = selectedUsersForTeam[teamId] ?? [];
        const userIds = Array.from(new Set(rawUserIds));
        if (!userIds.length) return;

        const team = teams.find(t => t.id === teamId);
        if (!team) return;

        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];

        const selectedUsers = allUsers.filter(u => userIds.includes(u.id));
        setTeams(prev => prev.map(t => t.id === teamId ? {
            ...t,
            teamMembers: [...t.teamMembers, ...selectedUsers.map(u => ({ ...u, team_role: 'member' }))]
        } : t));

        setSelectedUsersForTeam(prev => ({ ...prev, [teamId]: [] }));
        setSearchQueries(prev => ({ ...prev, [teamId]: '' }));

        try {
            let successCount = 0;
            for (const userId of userIds) {
                const already = team.teamMembers.some(m => m.id === userId);
                if (already) continue;

                await addTeamMember(teamId, userId);
                successCount++;
            }
            setToast({ message: `${successCount} member${successCount !== 1 ? 's' : ''} added successfully.`, type: 'success' });
        } catch (addError: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to add members: ${addError.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    async function handleSetLeader(teamId: string, userId: string) {
        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];

        setTeams(prev =>
            prev.map(t =>
                t.id === teamId
                    ? {
                        ...t,
                        teamMembers: t.teamMembers.map(m => ({
                            ...m,
                            team_role: m.id === userId ? 'leader' : 'member',
                        })),
                    }
                    : t
            )
        );

        try {
            await setTeamLeader(teamId, userId);
            setToast({ message: `Team leader updated successfully.`, type: 'success' });
        } catch (err: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to set leader: ${err.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    async function handleRemoveMember(teamId: string, userId: string) {
        const team = teams.find(t => t.id === teamId);
        if (!team) return;

        const isTargetLeader = team.teamMembers.find(m => m.id === userId)?.team_role === 'leader';
        const otherLeadersCount = team.teamMembers.filter(m => m.team_role === 'leader' && m.id !== userId).length;
        if (isTargetLeader && otherLeadersCount === 0) {
            setToast({ message: "Action blocked: You cannot remove the ONLY leader of a team.", type: 'error' });
            return;
        }

        setUpdatingTeamId(teamId);
        const previousTeams = [...teams];
        setTeams(prev =>
            prev.map(t => t.id === teamId ? { ...t, teamMembers: t.teamMembers.filter(m => m.id !== userId) } : t)
        );

        try {
            await removeTeamMember(teamId, userId);
            setToast({ message: `Member removed successfully.`, type: 'success' });
        } catch (removeError: any) {
            setTeams(previousTeams);
            setToast({ message: `Failed to remove member: ${removeError.message}`, type: 'error' });
        } finally {
            setUpdatingTeamId(null);
        }
    }

    const filteredTeams = teams.filter(team => team.name.toLowerCase().includes(teamSearchQuery.toLowerCase()));

    return {
        teams,
        filteredTeams,
        allUsers,
        selectedUsersForTeam,
        setSelectedUsersForTeam,
        searchQueries,
        setSearchQueries,
        teamSearchQuery,
        setTeamSearchQuery,
        teamViewMode,
        setTeamViewMode,
        isLoading,
        error,
        newTeamName,
        setNewTeamName,
        newTeamSelectedStudents,
        setNewTeamSelectedStudents,
        showStudentSelection,
        setShowStudentSelection,
        isCreatingTeam,
        user,
        isLeaderOfAny,
        toggleExpandTeam,
        handleCreateTeam,
        handleDeleteTeam,
        handleUnarchiveTeam,
        handlePermanentDeleteTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember,
        updatingTeamId,
        toast,
        setToast,
        loadTeams
    };
}
