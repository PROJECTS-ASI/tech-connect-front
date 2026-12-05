import { eventsData } from '../data/eventsData'
import type { EventData } from '../data/eventsData'

// Obtener todos los concursos simulados
export async function getMockEvents(): Promise<EventData[]> {
    return eventsData
}

// Obtener un concurso por su ID
export async function getMockEventById(
    eventId: string
): Promise<EventData | null> {
    return eventsData.find((event) => event.id === eventId) ?? null
}