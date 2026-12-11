import { useCallback, useEffect, useState } from 'react';
import type { User } from '../../../types/UserModel';
import type { Post } from '../../../types/PostModel';
import type { ReactionSummary } from '../../reactions/services/reactionService';
import {
  getFullProfileBundle,
  updateUserProfile,
  updateUserTechStack,
  uploadAvatarAndUpdateUser,
  type FollowUserSummary,
  type UpdateProfileInput,
} from '../services/profileService';

interface UseProfileState {
  profile: User | null;
  posts: Post[];
  reactionsByPost: Record<string, ReactionSummary>;
  commentCountsByPost: Record<string, number>;
  followers: FollowUserSummary[];
  following: FollowUserSummary[];
  currentUserId: string | null;
  isOwnProfile: boolean;
  loading: boolean;
  error: string | null;
  mutating: boolean;
  actionError: string | null;
}

export function useProfile(targetUserId?: string) {
  const [state, setState] = useState<UseProfileState>({
    profile: null,
    posts: [],
    reactionsByPost: {},
    commentCountsByPost: {},
    followers: [],
    following: [],
    currentUserId: null,
    isOwnProfile: false,
    loading: true,
    error: null,
    mutating: false,
    actionError: null,
  });

  const loadProfile = useCallback(async (showSkeleton = true) => {
    setState((prev) => ({
      ...prev,
      loading: showSkeleton ? true : prev.loading,
      error: null,
      actionError: null,
    }));
    try {
      const bundle = await getFullProfileBundle(targetUserId);
      setState({
        profile: bundle.profile,
        posts: bundle.posts,
        reactionsByPost: bundle.reactionsByPost,
        commentCountsByPost: bundle.commentCountsByPost,
        followers: bundle.followers,
        following: bundle.following,
        currentUserId: bundle.currentUserId,
        isOwnProfile: bundle.isOwnProfile,
        loading: false,
        error: null,
        mutating: false,
        actionError: null,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error inesperado al cargar el perfil.';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: message,
      }));
    }
  }, [targetUserId]);

  useEffect(() => {
    void loadProfile(true);
  }, [loadProfile]);

  const saveProfileInfo = async (input: UpdateProfileInput): Promise<boolean> => {
    if (!state.profile || !state.isOwnProfile) return false;
    setState((prev) => ({ ...prev, mutating: true, actionError: null }));
    try {
      const updated = await updateUserProfile(state.profile.id, input);
      setState((prev) => ({
        ...prev,
        profile: updated,
        mutating: false,
      }));
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al guardar cambios.';
      setState((prev) => ({ ...prev, mutating: false, actionError: message }));
      return false;
    }
  };

  const changeAvatar = async (file: File): Promise<boolean> => {
    if (!state.profile || !state.isOwnProfile) return false;
    setState((prev) => ({ ...prev, mutating: true, actionError: null }));
    try {
      const updated = await uploadAvatarAndUpdateUser(
        state.profile.id,
        file,
        state.profile.avatar_url
      );
      setState((prev) => ({
        ...prev,
        profile: updated,
        mutating: false,
      }));
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al subir la foto.';
      setState((prev) => ({ ...prev, mutating: false, actionError: message }));
      return false;
    }
  };

  const addTechnology = async (techName: string): Promise<boolean> => {
    if (!state.profile || !state.isOwnProfile) return false;
    const cleaned = techName.trim();
    if (!cleaned) return false;

    const alreadyExists = state.profile.tech_stack.some(
      (t) => t.toLowerCase() === cleaned.toLowerCase()
    );
    if (alreadyExists) {
      setState((prev) => ({
        ...prev,
        actionError: `"${cleaned}" ya está en tu stack tecnológico.`,
      }));
      return false;
    }

    setState((prev) => ({ ...prev, mutating: true, actionError: null }));
    try {
      const updated = await updateUserTechStack(state.profile.id, [
        ...state.profile.tech_stack,
        cleaned,
      ]);
      setState((prev) => ({
        ...prev,
        profile: updated,
        mutating: false,
      }));
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al agregar tecnología.';
      setState((prev) => ({ ...prev, mutating: false, actionError: message }));
      return false;
    }
  };

  const removeTechnology = async (techName: string): Promise<boolean> => {
    if (!state.profile || !state.isOwnProfile) return false;
    setState((prev) => ({ ...prev, mutating: true, actionError: null }));
    try {
      const nextStack = state.profile.tech_stack.filter((item) => item !== techName);
      const updated = await updateUserTechStack(state.profile.id, nextStack);
      setState((prev) => ({
        ...prev,
        profile: updated,
        mutating: false,
      }));
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al eliminar tecnología.';
      setState((prev) => ({ ...prev, mutating: false, actionError: message }));
      return false;
    }
  };

  const clearActionError = () => {
    setState((prev) => ({ ...prev, actionError: null }));
  };

  const handlePostUpdated = (updated: Post) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((item) => (item.id === updated.id ? updated : item)),
    }));
  };

  const handlePostDeleted = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((item) => item.id !== postId),
    }));
  };

  return {
    ...state,
    reloadProfile: loadProfile,
    saveProfileInfo,
    changeAvatar,
    addTechnology,
    removeTechnology,
    clearActionError,
    handlePostUpdated,
    handlePostDeleted,
  };
}
