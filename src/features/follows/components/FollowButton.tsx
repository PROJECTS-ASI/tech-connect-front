import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { useFollow } from '../hooks/useFollow'

interface Props {
    targetUserId: string
    currentUserId?: string | null
    isFollowing?: boolean
    onToggle?: (targetUserId: string, nextFollowing: boolean) => Promise<void> | void
    onChange?: (following: boolean) => void
    className?: string
}

function FollowButton({
    targetUserId,
    currentUserId,
    isFollowing: controlledFollowing,
    onToggle,
    onChange,
    className = '',
}: Props) {
    const isControlled = typeof controlledFollowing === 'boolean' && typeof onToggle === 'function'

    const [fetchedUserId, setFetchedUserId] = useState<string | null>(null)
    const [controlledBusy, setControlledBusy] = useState(false)

    const shouldFetchUser = currentUserId === undefined && !isControlled
    const resolvedUserId = currentUserId !== undefined ? currentUserId : fetchedUserId

    useEffect(() => {
        if (!shouldFetchUser) return

        let active = true
        supabase.auth.getUser().then(({ data }) => {
            if (active) setFetchedUserId(data.user?.id ?? null)
        })

        return () => {
            active = false
        }
    }, [shouldFetchUser])

    const standalone = useFollow(targetUserId, {
        currentUserId: resolvedUserId,
        skipInitialLoad: isControlled || !resolvedUserId || resolvedUserId === targetUserId,
        onChange,
    })

    // No mostrar el botón si soy yo mismo o no hay sesión
    if (!resolvedUserId || resolvedUserId === targetUserId) return null

    // En modo independiente, esperar al estado inicial para evitar parpadeo Seguir -> Siguiendo
    if (!isControlled && standalone.loading) return null

    const following = isControlled ? controlledFollowing : standalone.following
    const busy = isControlled ? controlledBusy : standalone.busy

    async function handleClick() {
        if (!isControlled) {
            await standalone.toggleFollow()
            return
        }

        if (controlledBusy || !onToggle) return
        setControlledBusy(true)
        try {
            await onToggle(targetUserId, !controlledFollowing)
            onChange?.(!controlledFollowing)
        } catch (error) {
            console.error('Error al seguir/dejar de seguir:', error)
        } finally {
            setControlledBusy(false)
        }
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={busy}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                following
                    ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
            } ${className}`}
        >
            {following ? 'Siguiendo' : 'Seguir'}
        </button>
    )
}

export default FollowButton