import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserNotifications } from '../services/dashboardService';
import type { Notification } from '../types/notification';

export function useNotifications(userId: string) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const channelRef = useRef<any>(null);

    useEffect(() => {
        if (!userId) return;
        let mounted = true;

        fetchUserNotifications(userId).then(({ data }) => {
            if (mounted) setNotifications(data ?? []);
        });

        if (channelRef.current) {
            supabase.removeChannel(channelRef.current);
            channelRef.current = null;
        }

        const channel = supabase
            .channel(`notifications-${userId}-${Date.now()}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`,
                },
                (payload) => {
                    if (mounted) {
                        setNotifications(prev => {
                            // Guard against duplicates
                            if (prev.some(n => n.id === (payload.new as any).id)) return prev;
                            return [payload.new as Notification, ...prev];
                        });
                    }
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
                    if (mounted) {
                        setNotifications(prev =>
                            prev.filter(n => n.id !== (payload.old as any).id)
                        );
                    }
                }
            )
            .subscribe();

        channelRef.current = channel;

        return () => {
            mounted = false;
            if (channelRef.current) {
                supabase.removeChannel(channelRef.current);
                channelRef.current = null;
            }
        };
    }, [userId]);

    const unreadCount = notifications.length;

    return { notifications, unreadCount };
}