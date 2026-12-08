import { supabase } from '../../../lib/supabase'
import { createNotification } from '../../notifications/services/notificationService'

async function getCurrentUserId() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No se pudo identificar al usuario.')
    return user.id
}

// ¿Yo sigo a este usuario?
export async function isFollowing(targetUserId: string): Promise<boolean> {
    const userId = await getCurrentUserId()

    const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', userId)
        .eq('following_id', targetUserId)
        .maybeSingle()

    if (error) throw error
    return !!data
}

// Seguir
export async function followUser(targetUserId: string) {
    const userId = await getCurrentUserId()
    if (userId === targetUserId) return

    const { error } = await supabase
        .from('follows')
        .insert({ follower_id: userId, following_id: targetUserId })

    if (error) throw error

    // La acción ya se guardó: si la notificación falla, no se considera error
    try {
        await createNotification({ recipientId: targetUserId, type: 'FOLLOW' })
    } catch (error) {
        console.error('No se pudo crear la notificación:', error)
    }
}

// Dejar de seguir
export async function unfollowUser(targetUserId: string) {
    const userId = await getCurrentUserId()

    const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', userId)
        .eq('following_id', targetUserId)

    if (error) throw error
}

// Personas que siguen a este usuario
export async function getFollowers(userId: string) {
    const { data, error } = await supabase
        .from('follows')
        .select('id, follower_id, users!follows_follower_id_fkey(id, first_name, last_name, avatar_url)')
        .eq('following_id', userId)

    if (error) throw error
    return data ?? []
}

// Personas a las que sigue este usuario
export async function getFollowing(userId: string) {
    const { data, error } = await supabase
        .from('follows')
        .select('id, following_id, users!follows_following_id_fkey(id, first_name, last_name, avatar_url)')
        .eq('follower_id', userId)

    if (error) throw error
    return data ?? []
}

// Cantidades (para el perfil)
export async function getFollowCounts(userId: string) {
    const [followers, following] = await Promise.all([
        supabase.from('follows').select('id', { count: 'exact', head: true }).eq('following_id', userId),
        supabase.from('follows').select('id', { count: 'exact', head: true }).eq('follower_id', userId)
    ])

    if (followers.error) throw followers.error
    if (following.error) throw following.error

    return { followers: followers.count ?? 0, following: following.count ?? 0 }
}