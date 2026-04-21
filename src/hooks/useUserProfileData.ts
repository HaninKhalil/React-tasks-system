import { useState, useCallback, useEffect } from 'react';
import { fetchUserProfile } from '../services/userService';
import { getUserTeamMemberships } from '../services/teamService';
import { getTasksByUserId } from '../services/taskService';
import { useAuthContext } from '../context/AuthContext';
import type { AppUser } from '../types/auth';

export function useUserProfileData(userId: string | undefined) {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

    const [userProfile, setUserProfile] = useState<AppUser | null>(null);
    const [userTeams, setUserTeams] = useState<any[]>([]);
    const [userTasks, setUserTasks] = useState<any[]>([]);
    
    const { user: currentUser, isLeaderOfAny } = useAuthContext();

    const loadProfile = useCallback(async () => {
        if (!userId) {
            setError("Invalid User ID");
            setIsLoading(false);
            return;
        }

        if (!currentUser) return;

        const canView = currentUser.role === 'instructor' || currentUser.id === userId || isLeaderOfAny;
        if (!canView) {
            setError("You do not have permission to view other users' administrative profiles.");
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const [profileRes, teamsData, tasksData] = await Promise.all([
                fetchUserProfile(userId),
                getUserTeamMemberships(userId),
                getTasksByUserId(userId)
            ]);

            if (profileRes.error) throw profileRes.error;

            setUserProfile(profileRes.data);
            setUserTeams(teamsData);
            setUserTasks(tasksData);
        } catch (err: any) {
            setError(err.message || "Failed to load user profile.");
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        loadProfile();
    }, [loadProfile]);

    return {
        isLoading,
        error,
        toast,
        setToast,
        userProfile,
        userTeams,
        userTasks,
        loadProfile
    };
}
