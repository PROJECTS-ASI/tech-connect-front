import { useEffect, useState } from 'react'
import { getFollowCounts } from '../services/followService'
import FollowListModal from './FollowListModal'

interface Props {
    userId: string
    refreshKey?: number
}

function FollowStats({ userId, refreshKey = 0 }: Props) {
    const [counts, setCounts] = useState({ followers: 0, following: 0 })
    const [mode, setMode] = useState<'followers' | 'following' | null>(null)

    useEffect(() => {
        getFollowCounts(userId)
            .then(setCounts)
            .catch((e) => console.error('Error al cargar contadores:', e))
    }, [userId, refreshKey])

    return (
        <>
            <div className="flex items-center gap-4 text-sm text-slate-600">
                <button type="button" onClick={() => setMode('followers')} className="hover:text-blue-600">
                    <strong>{counts.followers}</strong> seguidores
                </button>
                <button type="button" onClick={() => setMode('following')} className="hover:text-blue-600">
                    <strong>{counts.following}</strong> siguiendo
                </button>
            </div>

            {mode && <FollowListModal userId={userId} mode={mode} onClose={() => setMode(null)} />}
        </>
    )
}

export default FollowStats