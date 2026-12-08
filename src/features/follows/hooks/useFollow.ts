import { useCallback, useEffect, useState } from 'react'
import { followUser, isFollowing, unfollowUser } from '../services/followService'

export function useFollow(targetUserId: string) {
    const [following, setFollowing] = useState(false)
    const [busy, setBusy] = useState(false)

    const load = useCallback(async () => {
        try {
            setFollowing(await isFollowing(targetUserId))
        } catch (error) {
            console.error('Error al consultar seguimiento:', error)
        }
    }, [targetUserId])

    useEffect(() => {
        load()
    }, [load])

    async function toggleFollow() {
        if (busy) return
        setBusy(true)
        try {
            if (following) {
                await unfollowUser(targetUserId)
            } else {
                await followUser(targetUserId)
            }
            await load()
        } catch (error) {
            console.error('Error al seguir/dejar de seguir:', error)
        } finally {
            setBusy(false)
        }
    }

    return { following, busy, toggleFollow }
}