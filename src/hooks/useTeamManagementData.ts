import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { 
    getAllTeams, 
    getTeamsByLeader, 
    getTeamMembers, 
    createTeam as createTeamApi, 
    deleteTeam as deleteTeamApi, 
    addTeamMember, 
    setTeamLeader, 
    removeTeamMember 
} from '../services/teamService';
import { getStudents, getUsersByIds } from '../services/userService';
import type { AppUser } from '../types/auth';

export interface TeamMember extends Pick<AppUser, 'id' | 'full_name' | 'email'> {
    team_role: string;
}

export interface TeamWithMembers {
    id: string;
    name: string;
    teamMembers: TeamMember[];
    isExpanded: boolean;
}

export interface AllUsers {
    id: string;
    full_name: string | null;
    email: string;
}

export function useTeamManagementData() {
    const { user, isLeaderOfAny } = useAuthContext();

    const [teams, setTeams] = useState<TeamWithMembers[]>([]);
    const [allUsers, setAllUsers] = useState<AllUsers[]>([]);
    const [selectedUsersForTeam, setSelectedUsersForTeam] = useState<Record<string, string[]>>({});
    const [searchQueries, setSearchQueries] = useState<Record<string, string>>({});
    const [teamSearchQuery, setTeamSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newTeamName, setNewTeamName] = useState('');
    const [isCreatingTeam, setIsCreatingTeam] = useState(false);

    useEffect(() => {
        async function loadData() {
            if (!user) return;
            setIsLoading(true);
            setError(null);

            try {
                let teamsList: any[] = [];
                const isInstructor = user.role === 'instructor';

                if (isInstructor) {
                    teamsList = await getAllTeams();
                } else if (isLeaderOfAny) {
                    teamsList = await getTeamsByLeader(user.id);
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
        }

        loadData();
    }, [user, isLeaderOfAny]);

    function toggleExpandTeam(teamId: string) {
        setTeams(prev =>
            prev.map(t => t.id === teamId ? { ...t, isExpanded: !t.isExpanded } : t)
        );
    }

    async function handleCreateTeam(e: React.FormEvent) {
        e.preventDefault();
        if (!newTeamName.trim() || user?.role !== 'instructor') return;

        setIsCreatingTeam(true);
        setError(null);

        try {
            const data = await createTeamApi(newTeamName.trim());
            setNewTeamName('');
            if (data) {
                setTeams(prev => [
                    ...prev,
                    { id: data.id, name: data.name, teamMembers: [], isExpanded: true }
                ]);
            }
        } catch (insertError: any) {
            setError(`Failed to create team: ${insertError.message}`);
        } finally {
            setIsCreatingTeam(false);
        }
    }

    async function handleDeleteTeam(teamId: string) {
        if (user?.role !== 'instructor') return;
        const confirmDelete = window.confirm("Are you sure you want to delete this team?");
        if (!confirmDelete) return;

        try {
            await deleteTeamApi(teamId);
            setTeams(prev => prev.filter(t => t.id !== teamId));
        } catch (deleteError: any) {
            setError(`Failed to delete team: ${deleteError.message}`);
        }
    }

    async function handleAddMembersToTeam(teamId: string) {
        const userIds = selectedUsersForTeam[teamId] ?? [];
        if (!userIds.length) return;

        const team = teams.find(t => t.id === teamId);
        if (!team) return;

        setError(null);

        try {
            for (const userId of userIds) {
                const already = team.teamMembers.some(m => m.id === userId);
                if (already) continue;

                await addTeamMember(teamId, userId);

                const selectedUser = allUsers.find(u => u.id === userId);
                if (selectedUser) {
                    setTeams(prev =>
                        prev.map(t =>
                            t.id === teamId
                                ? { ...t, teamMembers: [...t.teamMembers, { ...selectedUser, team_role: 'member' }] }
                                : t
                        )
                    );
                }
            }

            setSelectedUsersForTeam(prev => ({ ...prev, [teamId]: [] }));
            setSearchQueries(prev => ({ ...prev, [teamId]: '' }));
        } catch (addError: any) {
            setError(`Failed to add member: ${addError.message}`);
        }
    }

    async function handleSetLeader(teamId: string, userId: string) {
        try {
            await setTeamLeader(teamId, userId);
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
        } catch (err: any) {
            setError(`Failed to set leader: ${err.message}`);
        }
    }

    async function handleRemoveMember(teamId: string, userId: string) {
        const confirmRemove = window.confirm("Are you sure you want to remove this member from the team?");
        if (!confirmRemove) return;

        try {
            await removeTeamMember(teamId, userId);
            setTeams(prev =>
                prev.map(t =>
                    t.id === teamId
                        ? { ...t, teamMembers: t.teamMembers.filter(m => m.id !== userId) }
                        : t
                )
            );
        } catch (removeError: any) {
            setError(`Failed to remove member: ${removeError.message}`);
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
        isLoading,
        error,
        newTeamName,
        setNewTeamName,
        isCreatingTeam,
        user,
        isLeaderOfAny,
        toggleExpandTeam,
        handleCreateTeam,
        handleDeleteTeam,
        handleAddMembersToTeam,
        handleSetLeader,
        handleRemoveMember
    };
}
