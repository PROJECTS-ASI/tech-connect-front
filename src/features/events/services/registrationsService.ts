
import { supabase } from '../../../lib/supabase'

const REGISTRATIONS_KEY = 'tech-connect-event-registrations'

// Obtener el usuario autenticado
export async function getCurrentUserId(): Promise<string> {
    const { data, error } = await supabase.auth.getUser()

    if (error) throw error

    if (!data.user) {
        throw new Error('Debes iniciar sesión para realizar esta acción.')
    }

    return data.user.id
}

// Obtener las inscripciones guardadas localmente
export function getRegisteredEventIds(): string[] {
    try {
        const stored = localStorage.getItem(REGISTRATIONS_KEY)

        return stored ? JSON.parse(stored) as string[] : []
    } catch {
        return []
    }
}

// Comprobar si el usuario está inscrito
export function isRegisteredForEvent(eventId: string): boolean {
    return getRegisteredEventIds().includes(eventId)
}

// Inscribir al usuario en un concurso
export async function registerForEvent(eventId: string): Promise<void> {
    const userId = await getCurrentUserId()

    const registrations = getRegisteredEventIds()

    if (registrations.includes(eventId)) {
        throw new Error('Ya estás inscrito en este concurso.')
    }

    registrations.push(eventId)

    localStorage.setItem(
        REGISTRATIONS_KEY,
        JSON.stringify(registrations)
    )

    console.log('Inscripción registrada para el usuario:', userId)
}

// Cancelar una inscripción
export function cancelRegistration(eventId: string): void {
    const registrations = getRegisteredEventIds()

    const updatedRegistrations = registrations.filter(
        (id) => id !== eventId
    )

    localStorage.setItem(
        REGISTRATIONS_KEY,
        JSON.stringify(updatedRegistrations)
    )
}
