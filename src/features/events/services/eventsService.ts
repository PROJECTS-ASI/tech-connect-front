import { supabase } from '../../../lib/supabase'
import type { EventData } from '../types/EventData'

const EVENT_SELECT = `
    id,
    user_id,
    content,
    image_url,
    type,
    event_date,
    created_at,
    updated_at,
    event_details (
        title,
        modality,
        location,
        registration_start,
        registration_end,
        featured,
        category,
        technologies,
        visibility,
        edition,
        team_min,
        team_max
    )
`

type ParticipantCount = {
    post_id: string
    participants_count: number | string
}

function mapPostToEvent(
    post: Record<string, any>,
    participantsByEvent: Map<string, number>
): EventData | null {
    const details = Array.isArray(post.event_details)
        ? post.event_details[0]
        : post.event_details

    if (!details) return null

    return {
        id: post.id,
        user_id: post.user_id,
        content: post.content,
        image_url: post.image_url,
        type: post.type,
        event_date: post.event_date,
        created_at: post.created_at,
        updated_at: post.updated_at,

        title: details.title,
        modality: details.modality,
        location: details.location,
        registrationStart: details.registration_start,
        registrationEnd: details.registration_end,
        participantsCount: participantsByEvent.get(post.id) ?? 0,
        featured: details.featured,
        isRegistered: false,
        category: details.category,
        technologies: details.technologies,
        visibility: details.visibility,
        edition: details.edition,
        teamMin: details.team_min ?? undefined,
        teamMax: details.team_max ?? undefined,
    } as EventData
}

function buildParticipantsMap(counts: unknown): Map<string, number> {
    const participantCounts = (counts ?? []) as ParticipantCount[]
    return new Map<string, number>(
        participantCounts.map((item): [string, number] => [
            item.post_id,
            Number(item.participants_count),
        ])
    )
}

export async function getEvents(): Promise<EventData[]> {
    const [postsResponse, countsResponse] = await Promise.all([
        supabase
            .from('posts')
            .select(EVENT_SELECT)
            .in('type', ['EVENT', 'HACKATHON'])
            .order('event_date', { ascending: true }),
        supabase.rpc('get_event_participants_counts'),
    ])

    if (postsResponse.error) {
        console.error('Error al obtener eventos:', postsResponse.error)
        throw postsResponse.error
    }

    if (countsResponse.error) {
        console.error('Error al obtener participantes:', countsResponse.error)
        throw countsResponse.error
    }

    const participantsByEvent = buildParticipantsMap(countsResponse.data)

    return (postsResponse.data ?? [])
        .map((post) => mapPostToEvent(post, participantsByEvent))
        .filter((event): event is EventData => event !== null)
}

export async function getEventById(
    eventId: string
): Promise<EventData | null> {
    const [postResponse, countsResponse] = await Promise.all([
        supabase
            .from('posts')
            .select(EVENT_SELECT)
            .eq('id', eventId)
            .in('type', ['EVENT', 'HACKATHON'])
            .maybeSingle(),
        supabase.rpc('get_event_participants_counts'),
    ])

    if (postResponse.error) {
        console.error('Error al obtener el evento:', postResponse.error)
        throw postResponse.error
    }

    if (!postResponse.data) return null

    if (countsResponse.error) {
        console.error('Error al obtener participantes:', countsResponse.error)
        throw countsResponse.error
    }

    const participantsByEvent = buildParticipantsMap(countsResponse.data)
    return mapPostToEvent(postResponse.data, participantsByEvent)
}
