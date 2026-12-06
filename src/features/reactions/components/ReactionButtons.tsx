import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { useReactions } from '../hooks/useReactions'

interface Props {
    postId: string
    postOwnerId: string
}

function ReactionButtons({ postId, postOwnerId }: Props) {
    const { likes, dislikes, myReaction, busy, toggleLike, toggleDislike } = useReactions(postId, postOwnerId)

    return (
        <>
            <button
                type="button"
                onClick={toggleLike}
                disabled={busy}
                className={`flex items-center gap-1.5 transition-colors disabled:opacity-60 ${myReaction === true ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'}`}
                title="Me gusta"
            >
                <ThumbsUp size={18} fill={myReaction === true ? 'currentColor' : 'none'} />
                <span>{likes}</span>
            </button>

            <button
                type="button"
                onClick={toggleDislike}
                disabled={busy}
                className={`flex items-center gap-1.5 transition-colors disabled:opacity-60 ${myReaction === false ? 'text-red-600' : 'text-slate-500 hover:text-red-600'}`}
                title="No me gusta"
            >
                <ThumbsDown size={18} fill={myReaction === false ? 'currentColor' : 'none'} />
                <span>{dislikes}</span>
            </button>
        </>
    )
}

export default ReactionButtons