import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProfile } from '../hooks/useProfile';
import { ProfileHeader } from '../components/ProfileHeader';
import { EditProfileModal } from '../components/EditProfileModal';
import { TechStackManager } from '../components/TechStackManager';
import { UserPostsList } from '../components/UserPostsList';
import { FollowStatsModal } from '../components/FollowStatsModal';
import FollowButton from '../../follows/components/FollowButton';
import { followUser, unfollowUser } from '../../follows/services/followService';

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  const {
    profile,
    posts,
    reactionsByPost,
    commentCountsByPost,
    followers,
    following,
    currentUserId,
    isOwnProfile,
    loading,
    error,
    mutating,
    actionError,
    reloadProfile,
    saveProfileInfo,
    changeAvatar,
    addTechnology,
    removeTechnology,
    clearActionError,
    handlePostUpdated,
    handlePostDeleted,
  } = useProfile(id);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [followModalState, setFollowModalState] = useState<{
    open: boolean;
    tab: 'followers' | 'following';
  }>({
    open: false,
    tab: 'followers',
  });

  if (loading) {
    return (
      <div className="p-5 lg:p-7">
        <div className="max-w-5xl space-y-5">
          <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-5 lg:p-7">
        <div className="max-w-2xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-base font-bold text-red-800">No se pudo cargar el perfil</h2>
          <p className="mt-1.5 text-sm text-red-700">
            {error ?? 'El usuario solicitado no existe o no tienes permisos para verlo.'}
          </p>
          <button
            type="button"
            onClick={() => void reloadProfile(true)}
            className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const isFollowingProfile = Boolean(
    currentUserId && followers.some((item) => item.profile.id === currentUserId)
  );

  const handleToggleFollow = async (targetUserId: string, nextFollowing: boolean) => {
    if (nextFollowing) {
      await followUser(targetUserId, currentUserId ?? undefined);
    } else {
      await unfollowUser(targetUserId, currentUserId ?? undefined);
    }
    await reloadProfile(false);
  };

  return (
    <div className="p-5 lg:p-7">
      <div className="max-w-5xl space-y-5">
        {/* Breadcrumb */}
        <p className="text-xs text-slate-500">
          Comunidad / {isOwnProfile ? 'Mi perfil' : 'Perfil de estudiante'}
        </p>

        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={clearActionError}
              className="ml-4 font-semibold text-amber-800 hover:underline"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Cabecera del perfil */}
        <ProfileHeader
          profile={profile}
          postsCount={posts.length}
          followersCount={followers.length}
          followingCount={following.length}
          isOwnProfile={isOwnProfile}
          mutating={mutating}
          onOpenEditModal={() => setIsEditOpen(true)}
          onSelectAvatar={(file) => void changeAvatar(file)}
          onOpenFollowModal={(tab) => setFollowModalState({ open: true, tab })}
          followActionSlot={
            !isOwnProfile ? (
              <FollowButton
                targetUserId={profile.id}
                currentUserId={currentUserId}
                isFollowing={isFollowingProfile}
                onToggle={handleToggleFollow}
                className="px-4 py-2 text-xs rounded-lg"
              />
            ) : undefined
          }
        />

        {/* Stack tecnológico a ancho completo */}
        <TechStackManager
          techStack={profile.tech_stack}
          isOwnProfile={isOwnProfile}
          mutating={mutating}
          onAddTech={addTechnology}
          onRemoveTech={removeTechnology}
        />

        {/* Publicaciones del usuario a ancho completo */}
        <UserPostsList
          posts={posts}
          profile={profile}
          isOwnProfile={isOwnProfile}
          currentUserId={currentUserId}
          reactionsByPost={reactionsByPost}
          commentCountsByPost={commentCountsByPost}
          onPostUpdated={handlePostUpdated}
          onPostDeleted={handlePostDeleted}
        />

        {isOwnProfile && (
          <EditProfileModal
            isOpen={isEditOpen}
            profile={profile}
            submitting={mutating}
            onClose={() => setIsEditOpen(false)}
            onSubmit={saveProfileInfo}
          />
        )}

        <FollowStatsModal
          isOpen={followModalState.open}
          initialTab={followModalState.tab}
          followers={followers}
          following={following}
          onClose={() => setFollowModalState((prev) => ({ ...prev, open: false }))}
        />
      </div>
    </div>
  );
}

export default ProfilePage;
