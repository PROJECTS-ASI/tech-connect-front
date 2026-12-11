import { useCallback, useEffect, useState } from 'react'
import { getSessionUserId, supabase } from '../../../lib/supabase'
import type { Notification } from '../../../types/Notification'
import {
    getNotifications,
    markAllAsRead,
    markAsRead,
} from '../services/notificationService'

export interface NotificationActor {
    id: string
    first_name: string
    last_name: string
    avatar_url: string | null
}

function useNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [actors, setActors] = useState<Record<string, NotificationActor>>({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Cargar notificaciones y usuarios que las generaron en lote
    const loadNotifications = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)

            const data = await getNotifications()
            setNotifications(data)

            const actorIds = [...new Set(data.map((item) => item.actor_id))]

            if (actorIds.length === 0) {
                setActors({})
                return
            }

            const { data: users, error: usersError } = await supabase
                .from('users')
                .select('id, first_name, last_name, avatar_url')
                .in('id', actorIds)

            if (usersError) throw usersError

            const actorsMap: Record<string, NotificationActor> = {}
            for (const user of users ?? []) {
                actorsMap[user.id] = user as NotificationActor
            }

            setActors(actorsMap)
        } catch (err) {
            console.error('Error al cargar notificaciones:', err)
            setError('No se pudieron cargar las notificaciones.')
        } finally {
            setLoading(false)
        }
    }, [])

    const handleMarkAsRead = async (id: string) => {
        try {
            setError(null)
            await markAsRead(id)

            setNotifications((prev) =>
                prev.map((item) =>
                    item.id === id ? { ...item, is_read: true } : item
                )
            )
        } catch (err) {
            console.error('Error al marcar como leída:', err)
            setError('No se pudo actualizar la notificación.')
        }
    }

    const handleMarkAllAsRead = async () => {
        try {
            setError(null)
            await markAllAsRead()

            setNotifications((prev) =>
                prev.map((item) => ({ ...item, is_read: true }))
            )
        } catch (err) {
            console.error('Error al marcar todas como leídas:', err)
            setError('No se pudieron actualizar las notificaciones.')
        }
    }

    useEffect(() => {
        loadNotifications()
    }, [loadNotifications])

    // Suscripción Realtime para actualizar la lista si llega o cambia una notificación
    useEffect(() => {
        let active = true
        let channel: ReturnType<typeof supabase.channel> | null = null

        async function subscribe() {
            const userId = await getSessionUserId()
            if (!active || !userId) return

            channel = supabase
                .channel(`notifications-page-${userId}`)
                .on(
                    'postgres_changes',
                    {
                        event: 'INSERT',
                        schema: 'public',
                        table: 'notifications',
                        filter: `recipient_id=eq.${userId}`,
                    },
                    async (payload) => {
                        const incoming = payload.new as Notification

                        setNotifications((prev) =>
                            prev.some((item) => item.id === incoming.id)
                                ? prev
                                : [incoming, ...prev]
                        )

                        const { data: actor } = await supabase
                            .from('users')
                            .select('id, first_name, last_name, avatar_url')
                            .eq('id', incoming.actor_id)
                            .maybeSingle()

                        if (active && actor) {
                            setActors((prev) => ({
                                ...prev,
                                [actor.id]: actor as NotificationActor,
                            }))
                        }
                    }
                )
                .on(
                    'postgres_changes',
                    {
                        event: 'UPDATE',
                        schema: 'public',
                        table: 'notifications',
                        filter: `recipient_id=eq.${userId}`,
                    },
                    (payload) => {
                        const updated = payload.new as Notification
                        setNotifications((prev) =>
                            prev.map((item) =>
                                item.id === updated.id ? { ...item, ...updated } : item
                            )
                        )
                    }
                )
                .subscribe()
        }

        subscribe()

        return () => {
            active = false
            if (channel) {
                supabase.removeChannel(channel)
            }
        }
    }, [])

    const unreadCount = notifications.filter((item) => !item.is_read).length

    return {
        notifications,
        actors,
        loading,
        error,
        unreadCount,
        loadNotifications,
        handleMarkAsRead,
        handleMarkAllAsRead,
    }
}

export default useNotifications
