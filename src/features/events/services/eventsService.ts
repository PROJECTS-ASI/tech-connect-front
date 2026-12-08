
import { supabase } from '../../../lib/supabase'
import type { EventData } from '../types/EventData'

export async function getEvents(): Promise<EventData[]> {
    const { data, error } = await supabase
        .from('posts')
        .select(`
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
        `)
        .in('type', ['EVENT', 'HACKATHON'])
        .order('event_date', { ascending: true })

    if (error) {
        console.error('Error al obtener eventos:', error)
        throw error
    }

    const { data: counts, error: countsError } = await supabase
        .rpc('get_event_participants_counts')

    if (countsError) {
        console.error('Error al obtener participantes:', countsError)
        throw countsError
    }

    type ParticipantCount = {
    post_id: string
    participants_count: number | string
}

const participantCounts = (counts ?? []) as ParticipantCount[]

const participantsByEvent = new Map<string, number>(
    participantCounts.map((item): [string, number] => [
        item.post_id,
        Number(item.participants_count),
    ])
)

    return (data ?? []).flatMap((post) => {
        const details = Array.isArray(post.event_details)
            ? post.event_details[0]
            : post.event_details

        if (!details) return []

        return [{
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
        } as EventData]
    })
}

export async function getEventById(
    eventId: string
): Promise<EventData | null> {
    const events = await getEvents()
    return events.find((event) => event.id === eventId) ?? null
}
