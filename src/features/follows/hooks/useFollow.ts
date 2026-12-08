import { useCallback, useEffect, useState } from 'react'
import { followUser, isFollowing, unfollowUser } from '../services/followService'

interface UseFollowOptions {
    currentUserId?: string | null
    skipInitialLoad?: boolean
    onChange?: (following: boolean) => void
}

export function useFollow(targetUserId: string, options: UseFollowOptions = {}) {
    const { currentUserId, skipInitialLoad = false, onChange } = options

    const [following, setFollowing] = useState(false)
    const [loading, setLoading] = useState(!skipInitialLoad)
    const [busy, setBusy] = useState(false)

    const load = useCallback(async () => {
        if (skipInitialLoad || !targetUserId) {
            setLoading(false)
            return
        }

        if (currentUserId && currentUserId === targetUserId) {
            setFollowing(false)
            setLoading(false)
            return
        }

        try {
            setLoading(true)
            setFollowing(await isFollowing(targetUserId, currentUserId ?? undefined))
        } catch (error) {
            console.error('Error al consultar seguimiento:', error)
        } finally {
            setLoading(false)
        }
    }, [targetUserId, currentUserId, skipInitialLoad])

    useEffect(() => {
        load()
    }, [load])

    async function toggleFollow() {
        if (busy || loading) return
        setBusy(true)

        const nextFollowing = !following

        try {
            if (following) {
                await unfollowUser(targetUserId, currentUserId ?? undefined)
            } else {
                await followUser(targetUserId, currentUserId ?? undefined)
            }

            setFollowing(nextFollowing)
            onChange?.(nextFollowing)
        } catch (error) {
            console.error('Error al seguir/dejar de seguir:', error)
        } finally {
            setBusy(false)
        }
    }

    return { following, loading, busy, toggleFollow }
}