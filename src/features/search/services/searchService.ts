
import { supabase } from '../../../lib/supabase'

export interface UserSearchResult {
    id: string
    first_name: string
    last_name: string
    academic_cycle: string | null
    biography: string | null
    avatar_url: string | null
    tech_stack: string[] | null
};

export interface PostSearchResult {
    id: string
    user_id: string
    content: string
    image_url: string | null
    type: 'POST' | 'EVENT' | 'HACKATHON'
    created_at: string
    updated_at: string
    users: {
        first_name: string
        last_name: string
        avatar_url: string | null
    }[] | null
};

export async function searchUsers(searchTerm: string) {
    const term = searchTerm.trim();
    if (!term) return [];

    // Buscar en campos de texto
    const { data: textResults, error: textError } = await supabase.from('users').select(`id,first_name,last_name,academic_cycle,biography,avatar_url,tech_stack`)
        .or( `first_name.ilike.%${term}%,last_name.ilike.%${term}%,academic_cycle.ilike.%${term}%,biography.ilike.%${term}%`).limit(20);

    if (textError) throw textError;

    // Buscar coincidencias exactas en el stack tecnológico
    const { data: stackResults, error: stackError } = await supabase.from('users').select(`id,first_name,last_name,academic_cycle,biography,avatar_url,tech_stack`).contains('tech_stack', [term]).limit(20);
    if (stackError) throw stackError;

    // Unificar resultados y evitar usuarios duplicados
    const users = new Map<string, UserSearchResult>();

    for (const user of [...(textResults ?? []), ...(stackResults ?? [])]) {
        users.set(user.id, user as UserSearchResult);
    };

    return Array.from(users.values());
};

export async function searchPosts(searchTerm: string) {
    const term = searchTerm.trim();
    if (!term) return [];

    const { data, error } = await supabase.from('posts').select(`id,user_id,content,image_url,type,created_at,updated_at,users(first_name,last_name,avatar_url)`)
        .eq('type', 'POST').ilike('content', `%${term}%`).order('created_at', { ascending: false }).limit(20)

    if (error) throw error;

    return (data ?? []) as PostSearchResult[];
};