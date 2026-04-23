import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserProfile } from '../services/userService';
import { isRunningProject } from '../utils/projectFilters';
import type { AppUser, TeamMembership } from '../types/auth';

interface AuthState {
  user: AppUser | null;
  memberships: TeamMembership[];
  isLeaderOfAny: boolean;
  isLeaderOf: (teamId: string) => boolean;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<AppUser | null>(null);
  const [memberships, setMemberships] = useState<TeamMembership[]>([]);
  const [hasActiveLeaderProject, setHasActiveLeaderProject] = useState(false);
  const [loading, setLoading] = useState(true);
  const initialLoad = useRef(true);

  useEffect(() => {
    let mounted = true;

    async function loadProfile(userId: string) {
      if (initialLoad.current) setLoading(true);
      const [profileRes, membershipsRes] = await Promise.all([
        fetchUserProfile(userId),
        supabase
          .from('team_members')
          .select('team_id, team_role')
          .eq('user_id', userId),
      ]);

      if (!mounted) return;

      const fetchedMemberships = (membershipsRes.data as TeamMembership[]) ?? [];

      if (profileRes.data) {
        setUser(profileRes.data);
        setMemberships(fetchedMemberships);
      } else {
        setUser(null);
        setMemberships([]);
        setHasActiveLeaderProject(false);
        initialLoad.current = false;
        setLoading(false);
        return;
      }

      const leaderTeamIds = fetchedMemberships
        .filter(m => m.team_role === 'leader')
        .map(m => m.team_id);

      if (leaderTeamIds.length === 0) {
        setHasActiveLeaderProject(false);
        initialLoad.current = false;
        setLoading(false);
        return;
      }

      const { data: projects } = await supabase
        .from('projects')
        .select('status, due_date')
        .in('team_id', leaderTeamIds);

      if (!mounted) return;

      setHasActiveLeaderProject((projects ?? []).some(isRunningProject));
      initialLoad.current = false;
      setLoading(false);
    }

    function clearUser() {
      if (!mounted) return;
      setUser(null);
      setMemberships([]);
      setHasActiveLeaderProject(false);
      initialLoad.current = false;
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      if (session?.user) loadProfile(session.user.id);
      else clearUser();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_IN' && session?.user) {
        loadProfile(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        clearUser();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const isLeaderOfAny = hasActiveLeaderProject;
  const isLeaderOf = (teamId: string) =>
    memberships.some(m => m.team_id === teamId && m.team_role === 'leader');

  const refreshUser = async () => {
    if (user) {
      const profileRes = await fetchUserProfile(user.id);
      if (profileRes.data) {
        setUser(profileRes.data);
      }
    }
  };

  return { user, memberships, isLeaderOfAny, isLeaderOf, loading, refreshUser };
}