import { useCallback, useEffect, useState } from 'react'
import {
    createComment,
    deleteComment,
    getCommentsByPost,
    updateComment,
    type CommentWithAuthor,
} from '../services/commentService'

export function useComments(
    postId: string,
    postOwnerId: string | null,
    currentUserId: string | null
) {
    const [comments, setComments] = useState<CommentWithAuthor[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const loadComments = useCallback(async () => {
        if (!postId) {
            setComments([])
            setLoading(false)
            return
        }

        try {
            setError('')
            const data = await getCommentsByPost(postId)
            setComments(data)
        } catch (err) {
            console.error('Error al cargar comentarios:', err)
            setError('No se pudieron cargar los comentarios.')
        } finally {
            setLoading(false)
        }
    }, [postId])

    useEffect(() => {
        setLoading(true)
        loadComments()
    }, [loadComments])

    const addComment = async (content: string, parentId: string | null = null) => {
        if (!currentUserId) {
            throw new Error('Debes iniciar sesión para comentar.')
        }

        const parentComment = parentId
            ? comments.find((item) => item.id === parentId) ?? null
            : null

        const newComment = await createComment({
            postId,
            postOwnerId,
            content,
            parentId,
            parentOwnerId: parentComment?.user_id ?? null,
            currentUserId,
        })

        setComments((prev) => [...prev, newComment])
        return newComment
    }

    const editComment = async (commentId: string, content: string) => {
        if (!currentUserId) {
            throw new Error('Debes iniciar sesión para editar.')
        }

        const updatedComment = await updateComment(commentId, content)
        setComments((prev) =>
            prev.map((item) => (item.id === commentId ? updatedComment : item))
        )
        return updatedComment
    }

    const removeComment = async (commentId: string) => {
        if (!currentUserId) {
            throw new Error('Debes iniciar sesión para eliminar.')
        }

        await deleteComment(commentId)

        // Reflejar en estado local el borrado en cascada de respuestas descendientes
        setComments((prev) => {
            const idsToDelete = new Set<string>([commentId])
            let foundNewReplies = true

            while (foundNewReplies) {
                foundNewReplies = false
                for (const item of prev) {
                    if (
                        item.parent_id &&
                        idsToDelete.has(item.parent_id) &&
                        !idsToDelete.has(item.id)
                    ) {
                        idsToDelete.add(item.id)
                        foundNewReplies = true
                    }
                }
            }

            return prev.filter((item) => !idsToDelete.has(item.id))
        })
    }

    return {
        comments,
        loading,
        error,
        loadComments,
        addComment,
        editComment,
        removeComment,
    }
}
