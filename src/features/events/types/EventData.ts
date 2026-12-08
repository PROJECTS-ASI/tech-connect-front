
import type { Post } from '../../../types/PostModel'

export interface EventData extends Post {
    title: string
    modality: 'Presencial' | 'Virtual'
    location: string
    registrationStart: string
    registrationEnd: string
    participantsCount: number
    featured: boolean
    isRegistered: boolean

    category: string
    technologies: string[]
    visibility: 'INTERNO' | 'EXTERNO'
    edition: string
    teamMin?: number
    teamMax?: number
}
