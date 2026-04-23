import { supabase } from '../lib/supabaseClient';

export type TeamArchiveFilter = 'active' | 'archived' | 'all';

function applyArchiveFilter(query: any, archiveFilter: TeamArchiveFilter) {
    if (archiveFilter === 'active') return query.eq('is_archived', false);
    if (archiveFilter === 'archived') return query.eq('is_archived', true);
    return query;
}

export async function getAllTeams(archiveFilter: TeamArchiveFilter = 'active') {
    const query = applyArchiveFilter(
        supabase
            .from('teams')
            .select('*'),
        archiveFilter
    );

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data ?? [];
}

export async function getTeamsByLeader(userId: string, archiveFilter: TeamArchiveFilter = 'active') {
    const { data: memberRows, error: memberError } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', userId)
        .eq('team_role', 'leader');

    if (memberError) throw memberError;
    const teamIds = (memberRows ?? []).map((m: any) => m.team_id);

    if (teamIds.length === 0) return [];

    const query = applyArchiveFilter(
        supabase
            .from('teams')
            .select('*')
            .in('id', teamIds),
        archiveFilter
    );

    const { data, error } = await query;

    if (error) throw error;
    return data ?? [];
}

export async function getUserTeamMemberships(userId: string) {
    const { data, error } = await supabase
        .from('team_members')
        .select('team_id, team_role, teams(id, name)')
        .eq('user_id', userId);

    if (error) throw error;
    // Filter out memberships for teams that may have been deleted (ghost memberships)
    const memberships = data ?? [];
    return memberships.filter((m: any) => m.teams !== null);
}

export async function getTeamMembers(teamId: string) {
    const { data, error } = await supabase
        .from('team_members')
        .select('user_id, team_role, users(id, full_name, email, avatar)')
        .eq('team_id', teamId);

    if (error) throw error;
    return data ?? [];
}

export async function createTeam(name: string, createdBy: string, memberIds: string[] = []) {
    const { data, error } = await supabase
        .from('teams')
        .insert({ name, created_by: createdBy })
        .select()
        .single();

    if (error) throw error;

    if (memberIds.length > 0 && data) {
        const memberRecords = memberIds.map(userId => ({
            team_id: data.id,
            user_id: userId,
            team_role: 'member'
        }));
        
        const { error: memberError } = await supabase
            .from('team_members')
            .insert(memberRecords);
        
        if (memberError) {
            // Rollback team creation if member insertion fails
            await supabase.from('teams').delete().eq('id', data.id);
            throw memberError;
        }
    }

    return data;
}

export async function deleteTeam(teamId: string) {
    const { error } = await supabase
        .from('teams')
        .delete()
        .eq('id', teamId);

    if (error) throw error;
}

export async function archiveTeam(teamId: string) {
    const { error } = await supabase
        .from('teams')
        .update({ is_archived: true })
        .eq('id', teamId);

    if (error) throw error;
}

export async function unarchiveTeam(teamId: string) {
    const { error } = await supabase
        .from('teams')
        .update({ is_archived: false })
        .eq('id', teamId);

    if (error) throw error;
}

export async function addTeamMember(teamId: string, userId: string, role: string = 'member') {
    const { error } = await supabase
        .from('team_members')
        .insert({ team_id: teamId, user_id: userId, team_role: role });

    if (error) throw error;
}

export async function removeTeamMember(teamId: string, userId: string) {
    const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('team_id', teamId)
        .eq('user_id', userId);

    if (error) throw error;
}

export async function setTeamLeader(teamId: string, userId: string) {
    // Step 1 — demote all current leaders to member
    const { error: demoteError } = await supabase
        .from('team_members')
        .update({ team_role: 'member' })
        .eq('team_id', teamId);

    if (demoteError) throw demoteError;

    // Step 2 — promote the selected user
    const { error: promoteError } = await supabase
        .from('team_members')
        .update({ team_role: 'leader' })
        .eq('team_id', teamId)
        .eq('user_id', userId);

    if (promoteError) throw promoteError;
}
