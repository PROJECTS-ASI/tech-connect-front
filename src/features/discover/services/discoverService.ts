import { getSessionUserId, supabase } from '../../../lib/supabase'
import { getMyFollowingIds } from '../../follows/services/followService'

export interface DiscoverUser {
    id: string
    first_name: string
    last_name: string
    academic_cycle: string | null
    biography: string | null
    avatar_url: string | null
    tech_stack: string[]
    created_at: string
    commonTechs: string[]
}

export interface DiscoverUsersResult {
    currentUserId: string
    myTechStack: string[]
    followingIds: Set<string>
    suggestions: DiscoverUser[]
}

function getCommonTechs(myTechStack: string[], otherTechStack: string[]): string[] {
    if (myTechStack.length === 0 || otherTechStack.length === 0) return []

    const myNormalized = new Set(myTechStack.map((tech) => tech.trim().toLowerCase()))
    return otherTechStack.filter((tech) => myNormalized.has(tech.trim().toLowerCase()))
}

export async function getDiscoverUsers(
    providedUserId?: string,
    providedFollowingIds?: Set<string>
): Promise<DiscoverUsersResult> {
    let userId = providedUserId
    if (!userId) {
        const sessionUserId = await getSessionUserId()
        if (!sessionUserId) {
            throw new Error('No se pudo identificar al usuario.')
        }
        userId = sessionUserId
    }

    const [meResponse, usersResponse, followingIds] = await Promise.all([
        supabase
            .from('users')
            .select('tech_stack')
            .eq('id', userId)
            .maybeSingle(),
        supabase
            .from('users')
            .select('id, first_name, last_name, academic_cycle, biography, avatar_url, tech_stack, created_at')
            .neq('id', userId)
            .order('created_at', { ascending: false })
            .limit(60),
        providedFollowingIds
            ? Promise.resolve(providedFollowingIds)
            : getMyFollowingIds(userId),
    ])

    if (meResponse.error) throw meResponse.error
    if (usersResponse.error) throw usersResponse.error

    const myTechStack = Array.isArray(meResponse.data?.tech_stack)
        ? meResponse.data.tech_stack
        : []

    const suggestions: DiscoverUser[] = (usersResponse.data ?? [])
        .filter((candidate) => !followingIds.has(candidate.id))
        .map((candidate) => {
            const techStack = Array.isArray(candidate.tech_stack) ? candidate.tech_stack : []
            return {
                id: candidate.id,
                first_name: candidate.first_name,
                last_name: candidate.last_name,
                academic_cycle: candidate.academic_cycle,
                biography: candidate.biography,
                avatar_url: candidate.avatar_url,
                tech_stack: techStack,
                created_at: candidate.created_at,
                commonTechs: getCommonTechs(myTechStack, techStack),
            }
        })
        .sort((a, b) => {
            if (b.commonTechs.length !== a.commonTechs.length) {
                return b.commonTechs.length - a.commonTechs.length
            }
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        })

    return {
        currentUserId: userId,
        myTechStack,
        followingIds,
        suggestions,
    }
}
