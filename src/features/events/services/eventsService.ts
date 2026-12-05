
import type { EventData } from '../data/eventsData'

import {
    getMockEvents,
    getMockEventById,
} from './eventsMockService'

// Obtener todos los concursos
export async function getEvents(): Promise<EventData[]> {
    return getMockEvents()
}

// Obtener un concurso por su ID
export async function getEventById(
    eventId: string
): Promise<EventData | null> {
    return getMockEventById(eventId)
}
