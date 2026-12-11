import { getSessionUserId, supabase } from '../../../lib/supabase';
import type { User } from '../../../types/UserModel';
import type { Post } from '../../../types/PostModel';
import type { Follow } from '../../../types/Follow';
import {
  getReactionsSummaryByPostIds,
  type ReactionSummary,
} from '../../reactions/services/reactionService';
import { getCommentCountsByPostIds } from '../../comments/services/commentService';

export const AVATARS_BUCKET =
  import.meta.env.VITE_BUCKET_NAME_IMAGES || 'tech-connect-images';

export const PROFILE_UPDATED_EVENT = 'profile:updated';

function emitProfileUpdated() {
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export interface UpdateProfileInput {
  first_name: string;
  last_name: string;
  academic_cycle?: string | null;
  biography?: string | null;
}

export interface FollowUserSummary {
  followId: string;
  createdAt: string;
  profile: User;
}

export interface ProfileBundle {
  profile: User;
  posts: Post[];
  reactionsByPost: Record<string, ReactionSummary>;
  commentCountsByPost: Record<string, number>;
  followers: FollowUserSummary[];
  following: FollowUserSummary[];
  currentUserId: string | null;
  isOwnProfile: boolean;
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  try {
    return await getSessionUserId();
  } catch (error) {
    console.warn('No se pudo obtener la sesión activa:', error);
    return null;
  }
}

export async function getUserById(userId: string): Promise<User> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    throw new Error(`No se pudo cargar el perfil del usuario: ${error.message}`);
  }

  return {
    ...(data as User),
    tech_stack: Array.isArray(data.tech_stack) ? data.tech_stack : [],
  };
}

export async function getUserPosts(userId: string): Promise<Post[]> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', userId)
    .eq('type', 'POST')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar las publicaciones: ${error.message}`);
  }

  return (data ?? []) as Post[];
}

export async function getFollowRelations(userId: string): Promise<{
  followers: FollowUserSummary[];
  following: FollowUserSummary[];
}> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const [followersRes, followingRes] = await Promise.all([
    supabase
      .from('follows')
      .select('id, follower_id, following_id, created_at')
      .eq('following_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('follows')
      .select('id, follower_id, following_id, created_at')
      .eq('follower_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  if (followersRes.error) {
    throw new Error(`Error al obtener seguidores: ${followersRes.error.message}`);
  }
  if (followingRes.error) {
    throw new Error(`Error al obtener seguidos: ${followingRes.error.message}`);
  }

  const followerRows = (followersRes.data ?? []) as Follow[];
  const followingRows = (followingRes.data ?? []) as Follow[];

  const relatedIds = Array.from(
    new Set([
      ...followerRows.map((r) => r.follower_id),
      ...followingRows.map((r) => r.following_id),
    ])
  );

  if (relatedIds.length === 0) {
    return { followers: [], following: [] };
  }

  const { data: usersData, error: usersError } = await supabase
    .from('users')
    .select('id, first_name, last_name, academic_cycle, biography, avatar_url, tech_stack, created_at, updated_at')
    .in('id', relatedIds);

  if (usersError) {
    throw new Error(`Error al cargar datos de seguidores/seguidos: ${usersError.message}`);
  }

  const userMap = new Map<string, User>();
  for (const raw of usersData ?? []) {
    const u = raw as User;
    userMap.set(u.id, {
      ...u,
      tech_stack: Array.isArray(u.tech_stack) ? u.tech_stack : [],
    });
  }

  const fallbackUser = (id: string): User => ({
    id,
    first_name: 'Usuario',
    last_name: 'CERTUS',
    academic_cycle: null,
    biography: null,
    avatar_url: null,
    tech_stack: [],
    created_at: '',
    updated_at: '',
  });

  const followers: FollowUserSummary[] = followerRows.map((row) => ({
    followId: row.id,
    createdAt: row.created_at,
    profile: userMap.get(row.follower_id) ?? fallbackUser(row.follower_id),
  }));

  const following: FollowUserSummary[] = followingRows.map((row) => ({
    followId: row.id,
    createdAt: row.created_at,
    profile: userMap.get(row.following_id) ?? fallbackUser(row.following_id),
  }));

  return { followers, following };
}

export async function getFullProfileBundle(targetUserId?: string): Promise<ProfileBundle> {
  const currentUserId = await getAuthenticatedUserId();
  const normalizedTarget =
    targetUserId?.trim().toLowerCase() === 'me' ? undefined : targetUserId;

  if (normalizedTarget && !isValidUuid(normalizedTarget)) {
    throw new Error(
      `El identificador "${normalizedTarget}" no es un UUID válido. Visita /profile para ver tu perfil o usa un ID real.`
    );
  }

  const resolvedId = normalizedTarget ?? currentUserId;

  if (!resolvedId) {
    throw new Error('Debes iniciar sesión o indicar un ID de usuario para ver un perfil.');
  }

  const [profile, posts, followData] = await Promise.all([
    getUserById(resolvedId),
    getUserPosts(resolvedId),
    getFollowRelations(resolvedId),
  ]);

  const postIds = posts.map((post) => post.id);
  const [reactionsByPost, commentCountsByPost] = await Promise.all([
    getReactionsSummaryByPostIds(postIds, currentUserId),
    getCommentCountsByPostIds(postIds),
  ]);

  return {
    profile,
    posts,
    reactionsByPost,
    commentCountsByPost,
    followers: followData.followers,
    following: followData.following,
    currentUserId,
    isOwnProfile: Boolean(currentUserId && currentUserId === profile.id),
  };
}

export async function updateUserProfile(
  userId: string,
  payload: UpdateProfileInput
): Promise<User> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const { data, error } = await supabase
    .from('users')
    .update({
      first_name: payload.first_name.trim(),
      last_name: payload.last_name.trim(),
      academic_cycle: payload.academic_cycle?.trim() || null,
      biography: payload.biography?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`No se pudo actualizar el perfil: ${error.message}`);
  }

  emitProfileUpdated();

  return {
    ...(data as User),
    tech_stack: Array.isArray(data.tech_stack) ? data.tech_stack : [],
  };
}

export async function uploadAvatarAndUpdateUser(
  userId: string,
  file: File,
  previousAvatarUrl?: string | null
): Promise<User> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Formato no permitido. Usa JPG, PNG o WEBP.');
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxSizeBytes) {
    throw new Error('La imagen no debe superar los 5 MB.');
  }

  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `avatars/${userId}/avatar-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(AVATARS_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Error al subir la foto a Storage: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(AVATARS_BUCKET)
    .getPublicUrl(filePath);

  const avatarUrl = publicUrlData.publicUrl;

  const { data: updatedUser, error: updateError } = await supabase
    .from('users')
    .update({
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (updateError) {
    throw new Error(`La foto se subió, pero falló guardar avatar_url: ${updateError.message}`);
  }

  // Limpiar foto anterior en Storage si pertenecía al mismo bucket
  if (previousAvatarUrl && previousAvatarUrl !== avatarUrl) {
    try {
      const marker = `/object/public/${AVATARS_BUCKET}/`;
      const oldPath = decodeURIComponent(
        new URL(previousAvatarUrl).pathname.split(marker)[1] ?? ''
      );
      if (oldPath) {
        await supabase.storage.from(AVATARS_BUCKET).remove([oldPath]);
      }
    } catch (cleanupError) {
      console.warn('No se pudo eliminar el avatar anterior:', cleanupError);
    }
  }

  emitProfileUpdated();

  return {
    ...(updatedUser as User),
    tech_stack: Array.isArray(updatedUser.tech_stack) ? updatedUser.tech_stack : [],
  };
}

export async function updateUserTechStack(
  userId: string,
  nextTechStack: string[]
): Promise<User> {
  if (!isValidUuid(userId)) {
    throw new Error(`El identificador "${userId}" no es un UUID válido.`);
  }

  const normalized = Array.from(
    new Set(
      nextTechStack
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  );

  const { data, error } = await supabase
    .from('users')
    .update({
      tech_stack: normalized,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`No se pudo actualizar el stack tecnológico: ${error.message}`);
  }

  emitProfileUpdated();

  return {
    ...(data as User),
    tech_stack: Array.isArray(data.tech_stack) ? data.tech_stack : [],
  };
}
