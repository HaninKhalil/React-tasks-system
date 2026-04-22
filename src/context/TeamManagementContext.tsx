import { createContext, useContext } from 'react';
import type { AppUser } from '../types/auth';
import type { AllUsers, TeamWithMembers } from '../hooks/useTeamManagementData';

export interface TeamManagementContextValue {
    user: AppUser | null;
    isLeaderOfAny: boolean;
    allUsers: AllUsers[];
    selectedUsersForTeam: Record<string, string[]>;
    setSelectedUsersForTeam: (updater: (prev: Record<string, string[]>) => Record<string, string[]>) => void;
    searchQueries: Record<string, string>;
    setSearchQueries: (updater: (prev: Record<string, string>) => Record<string, string>) => void;
    toggleExpandTeam: (id: string) => void;
    requestArchiveTeam: (team: TeamWithMembers) => void;
    requestPermanentDeleteTeam: (team: TeamWithMembers) => void;
    handleUnarchiveTeam: (id: string) => void;
    handleAddMembersToTeam: (id: string) => void;
    handleSetLeader: (teamId: string, memberId: string) => void;
    handleRemoveMember: (teamId: string, memberId: string) => void;
    updatingTeamId: string | null;
    toast: { message: string, type: 'success' | 'error' } | null;
    setToast: (toast: { message: string, type: 'success' | 'error' } | null) => void;
}

const TeamManagementContext = createContext<TeamManagementContextValue | null>(null);

export function useTeamManagement(): TeamManagementContextValue {
    const ctx = useContext(TeamManagementContext);
    if (!ctx) throw new Error('useTeamManagement must be used inside <TeamManagementContext.Provider>');
    return ctx;
}

export default TeamManagementContext;
