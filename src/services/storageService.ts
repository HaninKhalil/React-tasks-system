import { supabase } from '../lib/supabaseClient';

export async function uploadAvatar(userId: string, file: File) {
    const { error } = await supabase.storage
        .from('avatars')
        .upload(userId, file, { upsert: true });

    if (error) return { url: null, error };

    const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(userId);

    const url = `${data.publicUrl}?t=${Date.now()}`;

    return { url, error: null };
}

export async function updateAvatarUrl(userId: string, url: string) {
    const { data, error } = await supabase
        .from('users')
        .update({ avatar: url })
        .eq('id', userId)
        .select();

    if (!error && (data === null || data.length === 0)) {
       return { error: { message: "No rows updated. Check RLS policies or user ID." } };
    }

    return { error };
}