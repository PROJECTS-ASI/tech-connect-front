
import type { Comment } from '../../../types/CommentModel';
import CommentItem from './CommentItem';

interface CommentListProps {
    comments: Comment[];
    currentUserId: string | null;
    currentUserName: string;
    onReply: (content: string, parentId: string) => void;
    onEdit: (commentId: string, content: string) => void;
    onDelete: (commentId: string) => void;
}

export default function CommentList({
    comments,
    currentUserId,
    currentUserName,
    onReply,
    onEdit,
    onDelete
}: CommentListProps) {

    // Mostrar únicamente los comentarios principales
    const mainComments = comments.filter(
        comment => comment.parent_id === null
    );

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
        );
    }

    return (
        <div className="space-y-4">
            {mainComments.map(comment => (
                <CommentItem
                    key={comment.id}
                    comment={comment}
                    comments={comments}
                    currentUserId={currentUserId}
                    currentUserName={currentUserName}
                    onReply={onReply}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
