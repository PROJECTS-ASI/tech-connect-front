import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useProfile } from '../hooks/useProfile';
import { ProfileHeader } from '../components/ProfileHeader';
import { EditProfileModal } from '../components/EditProfileModal';
import { TechStackManager } from '../components/TechStackManager';
import { UserPostsList } from '../components/UserPostsList';
import { FollowStatsModal } from '../components/FollowStatsModal';

interface ProfilePageProps {
  /** Permite inyectar el botón del Integrante 3 desde la ruta o wrapper si se desea */
  renderFollowButton?: (targetUserId: string) => ReactNode;
}

export function ProfilePage({ renderFollowButton }: ProfilePageProps) {
  const { id } = useParams<{ id: string }>();

  const {
    profile,
    posts,
    followers,
    following,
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
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <h2 className="text-base font-bold text-red-800">No se pudo cargar el perfil</h2>
          <p className="mt-1.5 text-sm text-red-700">
            {error ?? 'El usuario solicitado no existe o no tienes permisos para verlo.'}
          </p>
          <button
            type="button"
            onClick={() => void reloadProfile()}
            className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const authorName = `${profile.first_name} ${profile.last_name}`.trim();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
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
          !isOwnProfile && renderFollowButton ? renderFollowButton(profile.id) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <aside className="space-y-6 lg:col-span-1">
          <TechStackManager
            techStack={profile.tech_stack}
            isOwnProfile={isOwnProfile}
            mutating={mutating}
            onAddTech={addTechnology}
            onRemoveTech={removeTechnology}
          />
        </aside>

        <main className="lg:col-span-2">
          <UserPostsList posts={posts} authorName={authorName} />
        </main>
      </div>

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
  );
}

export default ProfilePage;