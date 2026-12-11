import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { Camera, Pencil } from 'lucide-react';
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
    event.target.value = '';
  };

  const fullName = `${profile.first_name} ${profile.last_name}`.trim();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Banner interno oscuro */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#102F60] px-5 py-4 text-white">
        <p className="text-xs font-bold tracking-wider sm:text-sm">
          APRENDEMOS. CREAMOS. CONECTAMOS.
        </p>
        <span className="text-[11px] font-medium text-blue-300">
          CERTUS Tech-Connect
        </span>
      </div>

      {/* Identidad + botón de acción */}
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={`Foto de perfil de ${fullName}`}
                className="h-full w-full rounded-full object-cover bg-slate-100 border border-slate-200"
              />
            ) : (
              <div
                aria-label={`Iniciales de ${fullName}`}
                className="flex h-full w-full items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-blue-700 sm:text-xl"
              >
                {getInitials(profile.first_name, profile.last_name)}
              </div>
            )}

            {isOwnProfile && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={mutating}
                />
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => fileInputRef.current?.click()}
                  title="Cambiar foto de perfil"
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Camera size={13} />
                </button>
              </>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-[#102F60] sm:text-2xl">
              {fullName}
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              {profile.academic_cycle || 'Estudiante de TI'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Estudiante de CERTUS · Lima, Perú
            </p>
          </div>
        </div>

        {/* Botón Editar perfil o Seguir */}
        <div className="flex shrink-0 items-center gap-2">
          {isOwnProfile ? (
            <button
              type="button"
              onClick={onOpenEditModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              <Pencil size={14} />
              Editar perfil
            </button>
          ) : (
            followActionSlot
          )}
        </div>
      </div>

      {/* Biografía */}
      <div className="mt-4">
        {profile.biography ? (
          <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600 sm:text-sm">
            {profile.biography}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400">
            {isOwnProfile
              ? 'Aún no has agregado una biografía. Haz clic en "Editar perfil" para presentarte a la comunidad.'
              : 'Este usuario aún no ha agregado una biografía.'}
          </p>
        )}
      </div>

      {/* Métricas en una línea */}
      <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-xs sm:text-sm">
        <button
          type="button"
          onClick={() => onOpenFollowModal('followers')}
          className="font-bold text-[#102F60] transition hover:text-blue-600"
        >
          {followersCount} {followersCount === 1 ? 'seguidor' : 'seguidores'}
        </button>

        <button
          type="button"
          onClick={() => onOpenFollowModal('following')}
          className="font-bold text-[#102F60] transition hover:text-blue-600"
        >
          {followingCount} seguidos
        </button>

        <span className="font-bold text-[#102F60]">
          {postsCount} {postsCount === 1 ? 'publicación' : 'publicaciones'}
        </span>
      </div>
    </section>
  );
}
