import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserProfile } from '../services/userService';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadProfile(userId: string) {
      const [profileRes, membershipsRes] = await Promise.all([
        fetchUserProfile(userId),
        supabase
          .from('team_members')
          .select('team_id, team_role')
          .eq('user_id', userId),
      ]);

      if (!mounted) return;

      if (profileRes.data) {
        setUser(profileRes.data);
        setMemberships((membershipsRes.data as TeamMembership[]) ?? []);
      } else {
        setUser(null);
        setMemberships([]);
      }
      setLoading(false);
    }

    function clearUser() {
      if (!mounted) return;
      setUser(null);
      setMemberships([]);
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

  const isLeaderOfAny = memberships.some(m => m.team_role === 'leader');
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