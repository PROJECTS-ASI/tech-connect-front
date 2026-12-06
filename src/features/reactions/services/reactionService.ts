import { supabase } from '../../../lib/supabase'
import { createNotification } from '../../notifications/services/notificationService'

export interface ReactionSummary {
    likes: number
    dislikes: number
    myReaction: boolean | null // true = like, false = dislike, null = ninguna
}

async function getCurrentUserId() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No se pudo identificar al usuario.')
    return user.id
}

// Cuenta likes/dislikes de una publicación y dice qué reacción tengo yo
export async function getReactionSummary(postId: string): Promise<ReactionSummary> {
    const userId = await getCurrentUserId()

    const { data, error } = await supabase
        .from('post_reactions')
        .select('user_id, is_like')
        .eq('post_id', postId)

    if (error) throw error

    const reactions = data ?? []
    const mine = reactions.find((r) => r.user_id === userId)

    return {
        likes: reactions.filter((r) => r.is_like).length,
        dislikes: reactions.filter((r) => !r.is_like).length,
        myReaction: mine ? mine.is_like : null
    }
}

// Da, cambia o quita una reacción
export async function toggleReaction(postId: string, postOwnerId: string, isLike: boolean) {
    const userId = await getCurrentUserId()

    const { data: existing, error: findError } = await supabase
        .from('post_reactions')
        .select('id, is_like')
        .eq('post_id', postId)
        .eq('user_id', userId)
        .maybeSingle()

    if (findError) throw findError

    let shouldNotify = false

    if (!existing) {
        const { error } = await supabase
            .from('post_reactions')
            .insert({ post_id: postId, user_id: userId, is_like: isLike })
        if (error) throw error
        shouldNotify = isLike
    } else if (existing.is_like === isLike) {
        const { error } = await supabase
            .from('post_reactions')
            .delete()
            .eq('id', existing.id)
        if (error) throw error
    } else {
        const { error } = await supabase
            .from('post_reactions')
            .update({ is_like: isLike })
            .eq('id', existing.id)
        if (error) throw error
        shouldNotify = isLike
    }

    // Notificación solo para LIKE y nunca a uno mismo
    if (shouldNotify && postOwnerId !== userId) {
        try {
            await createNotification({ recipientId: postOwnerId, type: 'LIKE', postId })
        } catch (error) {
            console.error('No se pudo crear la notificación:', error)
        }
    }
}

// Lista de quiénes reaccionaron a una publicación
export async function getUsersWhoReacted(postId: string) {
    const { data, error } = await supabase
        .from('post_reactions')
        .select('id, is_like, user_id, users(first_name, last_name, avatar_url)')
        .eq('post_id', postId)

    if (error) throw error
    return data ?? []
}