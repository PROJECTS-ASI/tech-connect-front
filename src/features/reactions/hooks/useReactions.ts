import { useCallback, useEffect, useState } from 'react'
import {
    EMPTY_REACTION_SUMMARY,
    getReactionSummary,
    toggleReaction,
    type ReactionSummary,
} from '../services/reactionService'

interface UseReactionsOptions {
    initialSummary?: ReactionSummary
    currentUserId?: string | null
}

function applyReactionToggle(prev: ReactionSummary, isLike: boolean): ReactionSummary {
    if (prev.myReaction === isLike) {
        return {
            likes: prev.likes - (isLike ? 1 : 0),
            dislikes: prev.dislikes - (isLike ? 0 : 1),
            myReaction: null,
        }
    }

    if (prev.myReaction === null) {
        return {
            likes: prev.likes + (isLike ? 1 : 0),
            dislikes: prev.dislikes + (isLike ? 0 : 1),
            myReaction: isLike,
        }
    }

    // Cambia de like a dislike o viceversa
    return {
        likes: prev.likes + (isLike ? 1 : -1),
        dislikes: prev.dislikes + (isLike ? -1 : 1),
        myReaction: isLike,
    }
}

export function useReactions(postId: string, postOwnerId: string, options: UseReactionsOptions = {}) {
    const { initialSummary, currentUserId } = options
    const hasPreloadedSummary = initialSummary !== undefined

    const [summary, setSummary] = useState<ReactionSummary>(initialSummary ?? EMPTY_REACTION_SUMMARY)
    const [busy, setBusy] = useState(false)

    // Sincronizar cuando el padre actualiza el resumen precargado
    useEffect(() => {
        if (initialSummary !== undefined) {
            setSummary(initialSummary)
        }
    }, [initialSummary])

    const load = useCallback(async () => {
        if (hasPreloadedSummary) return

        try {
            setSummary(await getReactionSummary(postId, currentUserId ?? undefined))
        } catch (error) {
            console.error('Error al cargar reacciones:', error)
        }
    }, [postId, currentUserId, hasPreloadedSummary])

    useEffect(() => {
        load()
    }, [load])

    async function react(isLike: boolean) {
        if (busy) return
        setBusy(true)
        try {
            await toggleReaction(postId, postOwnerId, isLike, currentUserId ?? undefined)
            setSummary((prev) => applyReactionToggle(prev, isLike))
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
        toggleDislike: () => react(false),
    }
}
