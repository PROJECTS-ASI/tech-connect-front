import { useCallback, useEffect, useState } from 'react'
import { getReactionSummary, toggleReaction, type ReactionSummary } from '../services/reactionService'

export function useReactions(postId: string, postOwnerId: string) {
    const [summary, setSummary] = useState<ReactionSummary>({ likes: 0, dislikes: 0, myReaction: null })
    const [busy, setBusy] = useState(false)

    const load = useCallback(async () => {
        try {
            setSummary(await getReactionSummary(postId))
        } catch (error) {
            console.error('Error al cargar reacciones:', error)
        }
    }, [postId])

    useEffect(() => {
        load()
    }, [load])

    async function react(isLike: boolean) {
        if (busy) return
        setBusy(true)
        try {
            await toggleReaction(postId, postOwnerId, isLike)
            await load()
        } catch (error) {
            console.error('Error al reaccionar:', error)
        } finally {
            setBusy(false)
        }
    }

    return {
        ...summary,
        busy,
        toggleLike: () => react(true),
        toggleDislike: () => react(false)
    }
}