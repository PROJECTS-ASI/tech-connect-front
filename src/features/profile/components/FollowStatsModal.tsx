import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { FollowUserSummary } from '../services/profileService';

interface FollowStatsModalProps {
  isOpen: boolean;
  initialTab: 'followers' | 'following';
  followers: FollowUserSummary[];
  following: FollowUserSummary[];
  onClose: () => void;
}

export function FollowStatsModal({
  isOpen,
  initialTab,
  followers,
  following,
  onClose,
}: FollowStatsModalProps) {
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const list = activeTab === 'followers' ? followers : following;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seguidores y seguidos"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-base font-bold text-slate-900">Conexiones</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            ✕
          </button>
        </div>

        {/* Pestañas */}
        <div className="grid grid-cols-2 border-b border-slate-200 text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('followers')}
            className={`py-2.5 text-center transition ${
              activeTab === 'followers'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Seguidores ({followers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('following')}
            className={`py-2.5 text-center transition ${
              activeTab === 'following'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Seguidos ({following.length})
          </button>
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-5 py-2">
          {list.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              {activeTab === 'followers'
                ? 'Aún no tiene seguidores.'
                : 'Aún no sigue a nadie.'}
            </p>
          ) : (
            list.map(({ followId, profile }) => {
              const name = `${profile.first_name} ${profile.last_name}`.trim();
              const initials = `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase();

              return (
                <Link
                  key={followId}
                  to={`/profile/${profile.id}`}
                  onClick={onClose}
                  className="flex items-center gap-3 py-3 transition hover:bg-slate-50 -mx-2 px-2 rounded-xl"
                >
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={name}
                      className="h-10 w-10 rounded-full object-cover bg-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {profile.academic_cycle || 'Miembro CERTUS'}
                    </p>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
