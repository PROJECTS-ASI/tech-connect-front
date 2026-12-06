import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { useFollow } from '../hooks/useFollow'

interface Props {
    targetUserId: string
}

function FollowButton({ targetUserId }: Props) {
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const { following, busy, toggleFollow } = useFollow(targetUserId)

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null))
    }, [])

    // No mostrar el botón si soy yo mismo
    if (!currentUserId || currentUserId === targetUserId) return null

    return (
        <button
            type="button"
            onClick={toggleFollow}
            disabled={busy}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition disabled:opacity-60 ${
                following
                    ? 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
        >
            {following ? 'Siguiendo' : 'Seguir'}
        </button>
    )
}

export default FollowButton