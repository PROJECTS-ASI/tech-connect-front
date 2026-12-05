
import type { Comment } from '../../../types/CommentModel';

const STORAGE_KEY = 'tech_connect_comments';

// Obtener todos los comentarios guardados
function getAllComments(): Comment[] {
    const storedComments = localStorage.getItem(STORAGE_KEY);

    if (!storedComments) return [];

    try {
        return JSON.parse(storedComments) as Comment[];
    } catch {
        console.error('No se pudieron leer los comentarios guardados.');
        return [];
    }
}

// Guardar los comentarios en localStorage
function saveComments(comments: Comment[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
}

// Consultar comentarios de una publicación
export function getCommentsByPost(postId: string): Comment[] {
    return getAllComments()
        .filter(comment => comment.post_id === postId)
        .sort((a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
}

// Crear un comentario o una respuesta
export function createComment(
    postId: string,
    userId: string,
    content: string,
    parentId: string | null = null
): Comment {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
        throw new Error('El comentario no puede estar vacío.');
    }

    const comments = getAllComments();

    const newComment: Comment = {
        id: crypto.randomUUID(),
        post_id: postId,
        user_id: userId,
        parent_id: parentId,
        content: trimmedContent,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };

    comments.push(newComment);
    saveComments(comments);

    return newComment;
}

// Editar un comentario propio
export function updateComment(
    commentId: string,
    userId: string,
    content: string
): Comment {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
        throw new Error('El comentario no puede estar vacío.');
    }

    const comments = getAllComments();

    const index = comments.findIndex(
        comment => comment.id === commentId
    );

    if (index === -1) {
        throw new Error('Comentario no encontrado.');
    }

    if (comments[index].user_id !== userId) {
        throw new Error('No puedes editar este comentario.');
    }

    comments[index] = {
        ...comments[index],
        content: trimmedContent,
        updated_at: new Date().toISOString()
    };

    saveComments(comments);

    return comments[index];
}

// Eliminar un comentario propio y sus respuestas
export function deleteComment(
    commentId: string,
    userId: string
): void {
    const comments = getAllComments();

    const comment = comments.find(
        item => item.id === commentId
    );

    if (!comment) {
        throw new Error('Comentario no encontrado.');
    }

    if (comment.user_id !== userId) {
        throw new Error('No puedes eliminar este comentario.');
    }

    // Identificar el comentario y todas sus respuestas descendientes
    const idsToDelete = new Set<string>([commentId]);

    let foundNewReplies = true;

    while (foundNewReplies) {
        foundNewReplies = false;

        comments.forEach(item => {
            if (
                item.parent_id &&
                idsToDelete.has(item.parent_id) &&
                !idsToDelete.has(item.id)
            ) {
                idsToDelete.add(item.id);
                foundNewReplies = true;
            }
        });
    }

    const remainingComments = comments.filter(
        item => !idsToDelete.has(item.id)
    );

    saveComments(remainingComments);
}

// Obtener la cantidad de comentarios de una publicación
export function getCommentCountByPost(postId: string): number {
    return getAllComments().filter(
        comment => comment.post_id === postId
    ).length;
}
