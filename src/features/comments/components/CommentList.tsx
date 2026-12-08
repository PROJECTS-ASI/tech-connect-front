import type { CommentWithAuthor } from '../services/commentService'
import CommentItem from './CommentItem'

interface CommentListProps {
    comments: CommentWithAuthor[]
    currentUserId: string | null
    onReply: (content: string, parentId: string) => Promise<void>
    onEdit: (commentId: string, content: string) => Promise<void>
    onDelete: (commentId: string) => Promise<void>
}

export default function CommentList({
    comments,
    currentUserId,
    onReply,
    onEdit,
    onDelete,
}: CommentListProps) {
    // Mostrar únicamente los comentarios principales
    const mainComments = comments.filter((comment) => comment.parent_id === null)

    if (mainComments.length === 0) {
        return (
            <div className="py-8 text-center">
                <p className="text-sm text-slate-500">
                    Todavía no hay comentarios.
                </p>

                <p className="mt-1 text-xs text-slate-400">
                    ¡Sé el primero en comentar esta publicación!
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {mainComments.map((comment) => (
                <CommentItem
                    key={comment.id}
                    comment={comment}
                    comments={comments}
                    currentUserId={currentUserId}
                    onReply={onReply}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}
