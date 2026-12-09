
import { supabase } from '../../../lib/supabase'

const BUCKET_NAME = import.meta.env.VITE_BUCKET_NAME_IMAGES;

export async function createPost(content: string, imageUrl: string | null = null) {
    const trimmedContent = content.trim();

    if (!trimmedContent && !imageUrl) {
        throw new Error('La publicación no puede estar vacía.');
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión para publicar.');
    }

    const objPost = {
        user_id: user.id,
        content: trimmedContent,
        image_url: imageUrl,
        type: 'POST',
    };

    const { data, error } = await supabase
        .from('posts')
        .insert(objPost)
        .select()
        .single();

    if (error) throw error;

    return data;
}

export async function updatePost(postId: string, content: string, imageUrl: string | null) {
    const trimmedContent = content.trim();

    if (!trimmedContent && !imageUrl) {
        throw new Error('La publicación no puede estar vacía.');
    }

    // 1. Identificar al usuario autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión para editar publicaciones.');
    }

    // 2. Obtener la publicación actual
    const { data: currentPost, error: fetchError } = await supabase
        .from('posts')
        .select('user_id, image_url')
        .eq('id', postId)
        .single();

    if (fetchError) throw fetchError;

    if (currentPost.user_id !== user.id) {
        throw new Error('No puedes editar publicaciones de otros usuarios.');
    }

    // 3. Actualizar la publicación
    const objPost = {
        content: trimmedContent,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
    };

    const { data, error: updateError } = await supabase
        .from('posts')
        .update(objPost)
        .eq('id', postId)
        .eq('user_id', user.id)
        .select()
        .single();

    if (updateError) throw updateError;

    // 4. Eliminar la imagen anterior si fue reemplazada o quitada
    const oldImageUrl = currentPost.image_url;

    if (oldImageUrl && oldImageUrl !== imageUrl) {
        try {
            const marker = `/object/public/${BUCKET_NAME}/`;
            const imagePath = decodeURIComponent(
                new URL(oldImageUrl).pathname.split(marker)[1] ?? ''
            );

            if (imagePath) {
                const { error: storageError } = await supabase
                    .storage
                    .from(BUCKET_NAME)
                    .remove([imagePath]);

                if (storageError) throw storageError;
            }
        } catch (error) {
            console.error(
                'La publicación se actualizó, pero no se pudo eliminar la imagen anterior:',
                error
            );
        }
    }

    return data;
}

export async function deletePost(postId: string) {
    // 1. Identificar al usuario autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Debes iniciar sesión para eliminar publicaciones.');
    }

    // 2. Obtener la publicación y comprobar su propietario
    const { data: post, error: fetchError } = await supabase
        .from('posts')
        .select('user_id, image_url')
        .eq('id', postId)
        .single();

    if (fetchError) throw fetchError;

    if (post.user_id !== user.id) {
        throw new Error('No puedes eliminar publicaciones de otros usuarios.');
    }

    // 3. Eliminar solamente la publicación propia
    const { data: deletedPost, error: deleteError } = await supabase
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('user_id', user.id)
        .select('id');

    if (deleteError) throw deleteError;

    if (!deletedPost || deletedPost.length === 0) {
        throw new Error('No se pudo eliminar la publicación. Verifica los permisos.');
    }

    // 4. Eliminar imagen de Storage si existe
    if (post.image_url) {
        try {
            const imageUrl = new URL(post.image_url);

            const path = decodeURIComponent(
                imageUrl.pathname.split(`/object/public/${BUCKET_NAME}/`)[1] ?? ''
            );

            if (path) {
                const { error: storageError } = await supabase
                    .storage
                    .from(BUCKET_NAME)
                    .remove([path]);

                if (storageError) throw storageError;
            }
        } catch (error) {
            console.error(
                'La publicación se eliminó, pero no se pudo eliminar la imagen:',
                error
            );
        }
    }
}

export async function getPostById(postId: string) {
    const { data, error } = await supabase
        .from('posts')
        .select(`*,users(id,first_name,last_name,avatar_url,academic_cycle)`)
        .eq('id', postId)
        .single();

    if (error) throw error;

    return data;
}
