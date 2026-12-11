
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

console.log('Supabase URL:', supabaseUrl)
console.log('Supabase Key cargada:', !!supabasePublishableKey)
console.log('Supabase Key prefijo:', supabasePublishableKey?.slice(0, 14))

if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error('Faltan las variables de entorno de Supabase')
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

export async function getSessionUserId(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) return session.user.id;

    const { data: { user } } = await supabase.auth.getUser();
    return user?.id ?? null;
}
