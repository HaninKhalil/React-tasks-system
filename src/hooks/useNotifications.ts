import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserNotifications } from '../services/dashboardService';
import type { Notification } from '../types/notification';

export function useNotifications(userId: string) {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        if (!userId) return;

        fetchUserNotifications(userId).then(({ data }) => {
            setNotifications(data ?? []);
        });

        const channel = supabase
            .channel(`notifications-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    setNotifications(prev => [payload.new as Notification, ...prev]);
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'DELETE',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    setNotifications(prev => prev.filter(n => n.id !== (payload.old as any).id));
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [userId]);

    const unreadCount = notifications.length;

    return { notifications, unreadCount };
}