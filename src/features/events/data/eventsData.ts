
import type { Post } from '../../../types/PostModel'

export interface EventData extends Post {
    title: string
    modality: 'Presencial' | 'Virtual'
    location: string
    registrationStart: string
    registrationEnd: string
    participantsCount: number
    featured: boolean
}

export const eventsData: EventData[] = [
    {
        id: 'event-001',
        user_id: 'demo-user',
        title: 'Hackathon Innovación Digital 2027',
        content: 'Desarrolla soluciones tecnológicas innovadoras para resolver problemas reales.',
        image_url: null,
        type: 'HACKATHON',
        event_date: '2027-03-20',
        created_at: '2026-11-27T00:00:00Z',
        updated_at: '2026-11-27T00:00:00Z',
        modality: 'Presencial',
        location: 'Sede CERTUS',
        registrationStart: '2027-02-01',
        registrationEnd: '2027-03-15',
        participantsCount: 128,
        featured: true
    },
    {
        id: 'event-002',
        user_id: 'demo-user',
        title: 'Concurso de Desarrollo Web',
        content: 'Demuestra tus habilidades creando experiencias web innovadoras.',
        image_url: null,
        type: 'EVENT',
        event_date: '2027-04-10',
        created_at: '2026-11-27T00:00:00Z',
        updated_at: '2026-11-27T00:00:00Z',
        modality: 'Virtual',
        location: 'Online',
        registrationStart: '2027-03-01',
        registrationEnd: '2027-04-05',
        participantsCount: 45,
        featured: false
    },
    {
        id: 'event-003',
        user_id: 'demo-user',
        title: 'Reto de Inteligencia Artificial',
        content: 'Crea propuestas utilizando inteligencia artificial para transformar la educación.',
        image_url: null,
        type: 'HACKATHON',
        event_date: '2027-05-15',
        created_at: '2026-11-27T00:00:00Z',
        updated_at: '2026-11-27T00:00:00Z',
        modality: 'Virtual',
        location: 'Online',
        registrationStart: '2027-04-01',
        registrationEnd: '2027-05-10',
        participantsCount: 76,
        featured: false
    },
    {
        id: 'event-004',
        user_id: 'demo-user',
        title: 'Feria Tecnológica CERTUS',
        content: 'Conoce proyectos tecnológicos desarrollados por estudiantes.',
        image_url: null,
        type: 'EVENT',
        event_date: '2027-06-12',
        created_at: '2026-11-27T00:00:00Z',
        updated_at: '2026-11-27T00:00:00Z',
        modality: 'Presencial',
        location: 'Sede CERTUS',
        registrationStart: '2027-05-01',
        registrationEnd: '2027-06-08',
        participantsCount: 90,
        featured: false
    }
]
