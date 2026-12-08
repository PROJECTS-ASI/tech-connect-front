import { useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { useReactions } from '../hooks/useReactions'
import type { ReactionSummary } from '../services/reactionService'
import ReactionUsersModal from './ReactionUsersModal'

interface Props {
    postId: string
    postOwnerId: string
    initialSummary?: ReactionSummary
    currentUserId?: string | null
}

function ReactionButtons({ postId, postOwnerId, initialSummary, currentUserId }: Props) {
    const { likes, dislikes, myReaction, busy, toggleLike, toggleDislike } = useReactions(postId, postOwnerId, {
        initialSummary,
        currentUserId,
    })
    const [showUsers, setShowUsers] = useState(false)

    return (
        <>
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={toggleLike}
                    disabled={busy}
                    className={`transition-colors disabled:opacity-60 ${myReaction === true ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
                    title="Me gusta"
                >
                    <ThumbsUp size={18} fill={myReaction === true ? 'currentColor' : 'none'} />
                </button>
                <button type="button" onClick={() => setShowUsers(true)} className="hover:underline" title="Ver quién reaccionó">
                    {likes}
                </button>
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={toggleDislike}
                    disabled={busy}
                    className={`transition-colors disabled:opacity-60 ${myReaction === false ? 'text-red-600' : 'text-slate-500 hover:text-red-600'}`}
                    title="No me gusta"
                >
                    <ThumbsDown size={18} fill={myReaction === false ? 'currentColor' : 'none'} />
                </button>
                <button type="button" onClick={() => setShowUsers(true)} className="hover:underline" title="Ver quién reaccionó">
                    {dislikes}
                </button>
            </div>

            {showUsers && <ReactionUsersModal postId={postId} onClose={() => setShowUsers(false)} />}
        </>
    )
}

export default ReactionButtons
