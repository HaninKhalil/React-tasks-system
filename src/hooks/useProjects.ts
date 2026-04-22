import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export interface SidebarProject {
    id: string;
    name: string;
}

function isVisibleSidebarProject(project: { due_date?: string | null; status?: string | null }) {
    if (project.status === 'completed') return false;
    if (!project.due_date) return true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(project.due_date);
    due.setHours(0, 0, 0, 0);

    return due >= today;
}

export function useProjects(userId: string) {
    const [projects, setProjects] = useState<SidebarProject[]>([]);

    useEffect(() => {
        if (!userId) return;

        async function fetchProjects() {
            const { data: memberRows } = await supabase
                .from('team_members')
                .select('team_id')
                .eq('user_id', userId);

            if (!memberRows?.length) {
                setProjects([]);
                return;
            }

            const teamIds = memberRows.map(r => r.team_id);

            const { data } = await supabase
                .from('projects')
                .select('id, name, due_date, status')
                .in('team_id', teamIds);

            setProjects((data ?? []).filter(isVisibleSidebarProject));
        }

        fetchProjects();

        const channel = supabase
            .channel(`projects-channel-${userId}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, fetchProjects)
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [userId]);

    return projects;
}
