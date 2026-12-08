
import { useCallback, useEffect, useState } from 'react';
import type { Comment } from '../../../types/CommentModel';

import {
    getCommentsByPost,
    createComment,
    updateComment,
    deleteComment
} from '../services/commentService';

export function useComments(postId: string, userId: string | null) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Cargar comentarios de la publicación
    const loadComments = useCallback(() => {
        try {
            setError('');
            const data = getCommentsByPost(postId);
            setComments(data);
        } catch (err) {
            console.error('Error al cargar comentarios:', err);
            setError('No se pudieron cargar los comentarios.');
        } finally {
            setLoading(false);
        }
    }, [postId]);

    useEffect(() => {
        setLoading(true);
        loadComments();
    }, [loadComments]);

    // Crear un comentario o una respuesta
    const addComment = (content: string, parentId: string | null = null) => {
        if (!userId) {
            throw new Error('Debes iniciar sesión para comentar.');
        }

        const newComment = createComment(
            postId,
            userId,
            content,
            parentId
        );

        loadComments();
        return newComment;
    };

    // Editar un comentario
    const editComment = (commentId: string, content: string) => {
        if (!userId) {
            throw new Error('Debes iniciar sesión para editar.');
        }

        const updatedComment = updateComment(
            commentId,
            userId,
            content
        );

        loadComments();
        return updatedComment;
    };

    // Eliminar un comentario
    const removeComment = (commentId: string) => {
        if (!userId) {
            throw new Error('Debes iniciar sesión para eliminar.');
        }

        deleteComment(commentId, userId);
        loadComments();
    };

    return {
        comments,
        loading,
        error,
        loadComments,
        addComment,
        editComment,
        removeComment
    };
}
