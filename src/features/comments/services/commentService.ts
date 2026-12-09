import { supabase } from '../../../lib/supabase'
import type { Comment } from '../../../types/CommentModel'
import { createNotification } from '../../notifications/services/notificationService'

export interface CommentAuthor {
    id: string
    first_name: string
    last_name: string
    avatar_url: string | null
}

export interface CommentWithAuthor extends Comment {
    users: CommentAuthor | CommentAuthor[] | null
}

interface CreateCommentParams {
    postId: string
    postOwnerId?: string | null
    content: string
    parentId?: string | null
    parentOwnerId?: string | null
    currentUserId?: string | null
}

const COMMENT_SELECT = 'id, post_id, user_id, parent_id, content, created_at, updated_at, users(id, first_name, last_name, avatar_url)';

async function resolveCurrentUserId(currentUserId?: string | null): Promise<string> {
    if (currentUserId) return currentUserId

    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) {
        throw new Error('Debes iniciar sesión para realizar esta acción.')
    }
    return user.id
}

// Consultar comentarios de una publicación (con datos del autor)
export async function getCommentsByPost(postId: string): Promise<CommentWithAuthor[]> {
    const { data, error } = await supabase
        .from('comments')
        .select(COMMENT_SELECT)
        .eq('post_id', postId)
        .order('created_at', { ascending: true })

    if (error) throw error
    return (data ?? []) as unknown as CommentWithAuthor[]
}

// Obtener en una sola consulta la cantidad de comentarios por publicación (evita N+1)
export async function getCommentCountsByPostIds(postIds: string[]): Promise<Record<string, number>> {
    if (postIds.length === 0) return {}

    const { data, error } = await supabase
        .from('comments')
        .select('post_id')
        .in('post_id', postIds)

    if (error) throw error

    const counts: Record<string, number> = {}
    for (const id of postIds) {
        counts[id] = 0
    }

    for (const row of data ?? []) {
        counts[row.post_id] = (counts[row.post_id] ?? 0) + 1
    }

    return counts
}

// Crear un comentario principal o una respuesta
export async function createComment({
    postId,
    postOwnerId = null,
    content,
    parentId = null,
    parentOwnerId = null,
    currentUserId = null,
}: CreateCommentParams): Promise<CommentWithAuthor> {
    const trimmedContent = content.trim()
    if (!trimmedContent) {
        throw new Error('El comentario no puede estar vacío.')
    }

    const userId = await resolveCurrentUserId(currentUserId)

    const { data, error } = await supabase
        .from('comments')
        .insert({
            post_id: postId,
            user_id: userId,
            parent_id: parentId,
            content: trimmedContent,
        })
        .select(COMMENT_SELECT)
        .single()

    if (error) throw error

    const created = data as unknown as CommentWithAuthor

    // La acción ya se guardó: si la notificación falla, no bloquea el comentario
    try {
        if (parentId) {
            if (parentOwnerId && parentOwnerId !== userId) {
                await createNotification({
                    recipientId: parentOwnerId,
                    type: 'REPLY',
                    postId,
                    commentId: created.id,
                })
            }
        } else if (postOwnerId && postOwnerId !== userId) {
            await createNotification({
                recipientId: postOwnerId,
                type: 'COMMENT',
                postId,
                commentId: created.id,
            })
        }
    } catch (notifError) {
        console.error('No se pudo crear la notificación del comentario:', notifError)
    }

    return created
}

// Editar un comentario propio
export async function updateComment(commentId: string, content: string): Promise<CommentWithAuthor> {
    const trimmedContent = content.trim()
    if (!trimmedContent) {
        throw new Error('El comentario no puede estar vacío.')
    }

    const { data, error } = await supabase
        .from('comments')
        .update({
            content: trimmedContent,
            updated_at: new Date().toISOString(),
        })
        .eq('id', commentId)
        .select(COMMENT_SELECT)
        .single()

    if (error) throw error
    return data as unknown as CommentWithAuthor
}

// Eliminar un comentario propio (PostgreSQL elimina respuestas descendientes con ON DELETE CASCADE)
export async function deleteComment(commentId: string): Promise<void> {
    const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

    if (error) throw error
}
