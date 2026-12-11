import { getSessionUserId, supabase } from '../../../lib/supabase'
import { createNotification } from '../../notifications/services/notificationService'

async function resolveCurrentUserId(currentUserId?: string): Promise<string> {
    if (currentUserId) return currentUserId

    const userId = await getSessionUserId()
    if (!userId) throw new Error('No se pudo identificar al usuario.')
    return userId
}

// Obtener en una sola consulta todos los IDs que sigo (evita N+1 en listas)
export async function getMyFollowingIds(currentUserId?: string): Promise<Set<string>> {
    const userId = await resolveCurrentUserId(currentUserId)

    const { data, error } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', userId)

    if (error) throw error
    return new Set((data ?? []).map((row) => row.following_id))
}

// ¿Yo sigo a este usuario?
export async function isFollowing(targetUserId: string, currentUserId?: string): Promise<boolean> {
    const userId = await resolveCurrentUserId(currentUserId)
    if (userId === targetUserId) return false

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
export async function followUser(targetUserId: string, currentUserId?: string) {
    const userId = await resolveCurrentUserId(currentUserId)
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
export async function unfollowUser(targetUserId: string, currentUserId?: string) {
    const userId = await resolveCurrentUserId(currentUserId)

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
        supabase.from('follows').select('id', { count: 'exact', head: true }).eq('follower_id', userId),
    ])

    if (followers.error) throw followers.error
    if (following.error) throw following.error

    return { followers: followers.count ?? 0, following: following.count ?? 0 }
}
