
import { getSessionUserId, supabase } from '../../../lib/supabase'

// Obtener el usuario autenticado (prioriza sesión local en memoria para evitar latencia extra)
export async function getCurrentUserId(): Promise<string> {
    const userId = await getSessionUserId()

    if (!userId) {
        throw new Error('Debes iniciar sesión para realizar esta acción.')
    }

    return userId
}

// Obtener los IDs de eventos en los que está inscrito el usuario
export async function getRegisteredEventIds(): Promise<string[]> {
    const userId = await getCurrentUserId()

    const { data, error } = await supabase
        .from('event_registrations')
        .select('post_id')
        .eq('user_id', userId)

    if (error) throw error

    return data.map((registration) => registration.post_id)
}

// Comprobar si el usuario está inscrito
export async function isRegisteredForEvent(
    eventId: string
): Promise<boolean> {
    const userId = await getCurrentUserId()

    const { data, error } = await supabase
        .from('event_registrations')
        .select('id')
        .eq('post_id', eventId)
        .eq('user_id', userId)
        .maybeSingle()

    if (error) throw error

    return data !== null
}

// Inscribir al usuario en un evento
export async function registerForEvent(eventId: string): Promise<void> {
    const userId = await getCurrentUserId()

    const { error } = await supabase
        .from('event_registrations')
        .insert({
            post_id: eventId,
            user_id: userId
        })

    if (error) {
        if (error.code === '23505') {
            throw new Error('Ya estás inscrito en este evento.')
        }

        throw error
    }
}

// Cancelar una inscripción
export async function cancelRegistration(eventId: string): Promise<void> {
    const userId = await getCurrentUserId()

    const { error } = await supabase
        .from('event_registrations')
        .delete()
        .eq('post_id', eventId)
        .eq('user_id', userId)

    if (error) throw error
}
