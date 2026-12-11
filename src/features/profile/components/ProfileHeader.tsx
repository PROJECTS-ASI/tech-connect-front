import { useRef, type ChangeEvent, type ReactNode } from 'react';
import type { User } from '../../../types/UserModel';

interface ProfileHeaderProps {
  profile: User;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  isOwnProfile: boolean;
  mutating: boolean;
  onOpenEditModal: () => void;
  onSelectAvatar: (file: File) => void;
  onOpenFollowModal: (tab: 'followers' | 'following') => void;
  /** Slot listo para insertar el botón de seguir/dejar de seguir del Integrante 3 */
  followActionSlot?: ReactNode;
}

function getInitials(firstName: string, lastName: string): string {
  const f = firstName.trim().charAt(0).toUpperCase();
  const l = lastName.trim().charAt(0).toUpperCase();
  return `${f}${l}` || 'TC';
}

export function ProfileHeader({
  profile,
  postsCount,
  followersCount,
  followingCount,
  isOwnProfile,
  mutating,
  onOpenEditModal,
  onSelectAvatar,
  onOpenFollowModal,
  followActionSlot,
}: ProfileHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onSelectAvatar(file);
    }
    // Permite volver a seleccionar el mismo archivo si fuera necesario
    event.target.value = '';
  };

  const fullName = `${profile.first_name} ${profile.last_name}`.trim();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Banner superior */}
      <div className="h-28 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 sm:h-36" />

      <div className="px-5 pb-6 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          {/* Avatar + nombre */}
          <div className="-mt-14 flex flex-col gap-3 sm:-mt-16 sm:flex-row sm:items-end">
            <div className="relative h-28 w-28 shrink-0 sm:h-32 sm:w-32">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`Foto de perfil de ${fullName}`}
                  className="h-full w-full rounded-full border-4 border-white object-cover shadow-md bg-slate-100"
                />
              ) : (
                <div
                  aria-label={`Iniciales de ${fullName}`}
                  className="flex h-full w-full items-center justify-center rounded-full border-4 border-white bg-indigo-100 text-2xl font-bold text-indigo-700 shadow-md sm:text-3xl"
                >
                  {getInitials(profile.first_name, profile.last_name)}
                </div>
              )}

              {isOwnProfile && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={mutating}
                  />
                  <button
                    type="button"
                    disabled={mutating}
                    onClick={() => fileInputRef.current?.click()}
                    title="Cambiar foto de perfil"
                    className="absolute bottom-1 right-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {mutating ? 'Subiendo...' : 'Foto'}
                  </button>
                </>
              )}
            </div>

            <div className="pt-1 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{fullName}</h1>
                {profile.academic_cycle && (
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                    {profile.academic_cycle}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-slate-500">Comunidad CERTUS · Tech-Connect</p>
            </div>
          </div>

          {/* Acciones del perfil */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isOwnProfile ? (
              <button
                type="button"
                onClick={onOpenEditModal}
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
              >
                Editar perfil
              </button>
            ) : (
              followActionSlot ?? (
                <div
                  data-follow-slot="integrante-3"
                  className="text-xs italic text-slate-400"
                >
                  {/* Espacio reservado para el componente FollowButton del Integrante 3 */}
                </div>
              )
            )}
          </div>
        </div>

        {/* Biografía */}
        <div className="mt-4 max-w-3xl">
          {profile.biography ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.biography}
            </p>
          ) : (
            <p className="text-sm italic text-slate-400">
              {isOwnProfile
                ? 'Aún no has agregado una biografía. Haz clic en "Editar perfil" para presentarte a la comunidad.'
                : 'Este usuario aún no ha agregado una biografía.'}
            </p>
          )}
        </div>

        {/* Métricas: Publicaciones, Seguidores, Seguidos */}
        <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-sm">
          <div>
            <span className="font-bold text-slate-900">{postsCount}</span>{' '}
            <span className="text-slate-600">
              {postsCount === 1 ? 'publicación' : 'publicaciones'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenFollowModal('followers')}
            className="group text-left transition hover:text-indigo-600"
          >
            <span className="font-bold text-slate-900 group-hover:text-indigo-600">
              {followersCount}
            </span>{' '}
            <span className="text-slate-600 group-hover:text-indigo-600">
              {followersCount === 1 ? 'seguidor' : 'seguidores'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenFollowModal('following')}
            className="group text-left transition hover:text-indigo-600"
          >
            <span className="font-bold text-slate-900 group-hover:text-indigo-600">
              {followingCount}
            </span>{' '}
            <span className="text-slate-600 group-hover:text-indigo-600">seguidos</span>
          </button>
        </div>
      </div>
    </section>
  );
}