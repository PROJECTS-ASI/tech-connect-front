import { getSessionUserId, supabase } from '../../../lib/supabase'
import type { Notification, NotificationType } from '../../../types/Notification'

export const NOTIFICATIONS_UPDATED_EVENT = 'notifications:updated'

interface CreateNotificationParams {
    recipientId: string
    type: NotificationType
    postId?: string | null
    commentId?: string | null
}

function emitNotificationsUpdated() {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT))
}

async function getCurrentUserId(): Promise<string> {
    const userId = await getSessionUserId()

    if (!userId) {
        throw new Error('No hay un usuario autenticado.')
    }

    return userId
}

// Crear notificación (función compartida por reacciones, comentarios y seguidores)
export async function createNotification({
    recipientId,
    type,
    postId = null,
    commentId = null,
}: CreateNotificationParams) {
    const actorId = await getCurrentUserId()

    if (actorId === recipientId) return

    const { error } = await supabase.from('notifications').insert({
        recipient_id: recipientId,
        actor_id: actorId,
        type,
        post_id: postId,
        comment_id: commentId,
    })

    if (error) throw error
}

// Consultar notificaciones del usuario autenticado
export async function getNotifications(): Promise<Notification[]> {
    const userId = await getCurrentUserId()

    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_id', userId)
        .order('created_at', { ascending: false })

    if (error) throw error
    return (data ?? []) as Notification[]
}

// Consultar cantidad de notificaciones sin leer (para el badge del Navbar)
export async function getUnreadNotificationsCount(currentUserId?: string): Promise<number> {
    const userId = currentUserId ?? (await getCurrentUserId())

    const { count, error } = await supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('recipient_id', userId)
        .eq('is_read', false)

    if (error) throw error
    return count ?? 0
}

// Marcar una notificación como leída
export async function markAsRead(notificationId: string) {
    const userId = await getCurrentUserId()

    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('recipient_id', userId)

    if (error) throw error
    emitNotificationsUpdated()
}

// Marcar todas como leídas
export async function markAllAsRead() {
    const userId = await getCurrentUserId()

    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('recipient_id', userId)
        .eq('is_read', false)

    if (error) throw error
    emitNotificationsUpdated()
}
