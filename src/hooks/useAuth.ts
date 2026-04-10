import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserProfile } from '../services/userService';
import { getSession, onAuthStateChange } from '../services/authService';
import type { AppUser, TeamMembership } from '../types/auth';

interface AuthState {
  user: AppUser | null;
  memberships: TeamMembership[];
  isLeaderOfAny: boolean;
  isLeaderOf: (teamId: string) => boolean;
  loading: boolean;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<AppUser | null>(null);
  const [memberships, setMemberships] = useState<TeamMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await getSession();
      if (!mounted) return;

      if (session?.user) {
        await loadProfile(session.user.id, mounted);
      } else {
        setLoading(false);
      }
    }

    init();

    const { data: listener } = onAuthStateChange(async (_event, session) => {
      if (!mounted) return;

      if (session?.user) {
        await loadProfile(session.user.id, mounted);
      } else {
        setUser(null);
        setMemberships([]);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function loadProfile(userId: string, mounted: boolean) {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;

    const [profileRes, membershipsRes] = await Promise.all([
      fetchUserProfile(userId),
      supabase
        .from('team_members')
        .select('team_id, team_role')
        .eq('user_id', userId),
    ]);

    if (!mounted) {
      isLoadingRef.current = false;
      return;
    }

    if (profileRes.error || !profileRes.data) {
      setUser(null);
      setMemberships([]);
    } else {
      setUser(profileRes.data);
      setMemberships((membershipsRes.data as TeamMembership[]) ?? []);
    }

    setLoading(false);
    isLoadingRef.current = false;
  }

  const isLeaderOfAny = memberships.some(m => m.team_role === 'leader');
  const isLeaderOf = (teamId: string) =>
    memberships.some(m => m.team_id === teamId && m.team_role === 'leader');

  return { user, memberships, isLeaderOfAny, isLeaderOf, loading };
}