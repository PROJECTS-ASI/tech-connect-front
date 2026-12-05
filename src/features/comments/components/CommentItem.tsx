
import { useState } from 'react';
import { MessageCircle, Pencil, Trash2 } from 'lucide-react';

import type { Comment } from '../../../types/CommentModel';
import CommentForm from './CommentForm';

interface CommentItemProps {
    comment: Comment;
    comments: Comment[];
    currentUserId: string | null;
    currentUserName: string;
    onReply: (content: string, parentId: string) => void;
    onEdit: (commentId: string, content: string) => void;
    onDelete: (commentId: string) => void;
}

export default function CommentItem({
    comment,
    comments,
    currentUserId,
    currentUserName,
    onReply,
    onEdit,
    onDelete
}: CommentItemProps) {
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Buscar las respuestas pertenecientes a este comentario
    const replies = comments.filter(
        item => item.parent_id === comment.id
    );

    // Comprobar si el comentario pertenece al usuario actual
    const isOwner = currentUserId === comment.user_id;

    // Formatear la fecha del comentario
    const formattedDate = new Date(comment.created_at).toLocaleString();

    const handleReply = (content: string) => {
        onReply(content, comment.id);
        setShowReplyForm(false);
    };

    const handleEdit = (content: string) => {
        onEdit(comment.id, content);
        setIsEditing(false);
    };

    const handleDelete = () => {
        const confirmed = window.confirm(
            '¿Estás seguro de que deseas eliminar este comentario?'
        );

        if (confirmed) {
            onDelete(comment.id);
        }
    };

    return (
        <div className="mt-4">
            <div className="rounded-lg bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            {comment.user_id === currentUserId ? currentUserName : 'Usuario'}
                        </p>

                        <p className="text-xs text-slate-400">
                            {formattedDate}
                        </p>
                    </div>
                </div>

                {isEditing ? (
                    <CommentForm
                        initialValue={comment.content}
                        buttonText="Guardar cambios"
                        onSubmit={handleEdit}
                        onCancel={() => setIsEditing(false)}
                    />
                ) : (
                    <p className="whitespace-pre-wrap break-words text-sm text-slate-700">
                        {comment.content}
                    </p>
                )}

                {!isEditing && (
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setShowReplyForm(!showReplyForm)}
                            className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
                        >
                            <MessageCircle size={14} />
                            Responder
                        </button>

                        {isOwner && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600"
                                >
                                    <Pencil size={14} />
                                    Editar
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
                                >
                                    <Trash2 size={14} />
                                    Eliminar
                                </button>
                            </>
                        )}
                    </div>
                )}

                {showReplyForm && (
                    <div className="mt-3">
                        <CommentForm
                            placeholder="Escribe una respuesta..."
                            buttonText="Responder"
                            onSubmit={handleReply}
                            onCancel={() => setShowReplyForm(false)}
                        />
                    </div>
                )}
            </div>

            {replies.length > 0 && (
                <div className="ml-5 border-l-2 border-slate-200 pl-3">
                    {replies.map(reply => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            comments={comments}
                            currentUserId={currentUserId}
                            currentUserName={currentUserName}
                            onReply={onReply}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
