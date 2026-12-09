import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Pencil, Trash2 } from 'lucide-react'

import type { CommentWithAuthor } from '../services/commentService'
import CommentForm from './CommentForm'

interface CommentItemProps {
    comment: CommentWithAuthor
    comments: CommentWithAuthor[]
    currentUserId: string | null
    onReply: (content: string, parentId: string) => Promise<void>
    onEdit: (commentId: string, content: string) => Promise<void>
    onDelete: (commentId: string) => Promise<void>
}

function formatDate(date: string) {
    return new Date(date).toLocaleString('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

export default function CommentItem({
    comment,
    comments,
    currentUserId,
    onReply,
    onEdit,
    onDelete,
}: CommentItemProps) {
    const [showReplyForm, setShowReplyForm] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const replies = comments.filter((item) => item.parent_id === comment.id)
    const isOwner = currentUserId === comment.user_id
    const isMainComment = comment.parent_id === null

    const author = Array.isArray(comment.users) ? comment.users[0] : comment.users
    const fullName = author ? `${author.first_name} ${author.last_name}`.trim() : 'Usuario'
    const initials = author
        ? `${author.first_name.charAt(0)}${author.last_name.charAt(0)}`.toUpperCase()
        : 'U'

    const isEdited =
        new Date(comment.updated_at).getTime() - new Date(comment.created_at).getTime() > 1000

    const handleReply = async (content: string) => {
        await onReply(content, comment.id)
        setShowReplyForm(false)
    }

    const handleEdit = async (content: string) => {
        await onEdit(comment.id, content)
        setIsEditing(false)
    }

    const handleConfirmDelete = async () => {
        try {
            setDeleting(true)
            await onDelete(comment.id)
            setShowDeleteModal(false)
        } finally {
            setDeleting(false)
        }
    }

    return (
        <div className="mt-4">
            <div className="rounded-lg bg-slate-50 p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <Link to={`/profile/${comment.user_id}`} className="shrink-0">
                            {author?.avatar_url ? (
                                <img
                                    src={author.avatar_url}
                                    alt={fullName}
                                    className="h-8 w-8 rounded-full object-cover"
                                />
                            ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-600">
                                    {initials}
                                </div>
                            )}
                        </Link>

                        <div className="min-w-0">
                            <Link
                                to={`/profile/${comment.user_id}`}
                                className="block truncate text-sm font-semibold text-slate-800 hover:text-blue-600 transition-colors"
                            >
                                {fullName}
                            </Link>

                            <p className="text-xs text-slate-400">
                                {formatDate(comment.created_at)}
                                {isEdited && <span className="ml-1">(editado)</span>}
                            </p>
                        </div>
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

                {!isEditing && (isMainComment || isOwner) && (
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                        {currentUserId && isMainComment && (
                            <button
                                type="button"
                                onClick={() => setShowReplyForm(!showReplyForm)}
                                className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 transition-colors"
                            >
                                <MessageCircle size={14} />
                                Responder
                            </button>
                        )}

                        {isOwner && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 transition-colors"
                                >
                                    <Pencil size={14} />
                                    Editar
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowDeleteModal(true)}
                                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 transition-colors"
                                >
                                    <Trash2 size={14} />
                                    Eliminar
                                </button>
                            </>
                        )}
                    </div>
                )}

                {isMainComment && showReplyForm && (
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
                    {replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            comments={comments}
                            currentUserId={currentUserId}
                            onReply={onReply}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}

            {showDeleteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => !deleting && setShowDeleteModal(false)}
                >
                    <div
                        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                            <Trash2 size={22} />
                        </div>
                        <h3 className="text-center text-lg font-bold text-slate-800">
                            ¿Eliminar comentario?
                        </h3>
                        <p className="mt-2 text-center text-sm text-slate-500">
                            {replies.length > 0
                                ? 'Esta acción eliminará tu comentario y sus respuestas asociadas.'
                                : 'Esta acción eliminará tu comentario y no podrás recuperarlo.'}
                        </p>

                        <div className="mt-6 flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => setShowDeleteModal(false)}
                                disabled={deleting}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
