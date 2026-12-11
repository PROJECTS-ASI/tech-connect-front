import { Link } from 'react-router-dom';
import type { Post } from '../../../types/PostModel';

interface UserPostsListProps {
  posts: Post[];
  authorName: string;
}

const POST_TYPE_BADGES: Record<
  Post['type'],
  { label: string; className: string }
> = {
  POST: {
    label: 'Publicación',
    className: 'bg-slate-100 text-slate-700 ring-slate-600/15',
  },
  EVENT: {
    label: 'Evento',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  HACKATHON: {
    label: 'Hackathon',
    className: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  },
};

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function UserPostsList({ posts, authorName }: UserPostsListProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Publicaciones</h2>
        <span className="text-sm text-slate-500">{posts.length} en total</span>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">
            {authorName} aún no ha realizado publicaciones.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cuando comparta posts, eventos o hackathons aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const badge = POST_TYPE_BADGES[post.type] ?? POST_TYPE_BADGES.POST;
            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDate(post.created_at)}
                    </span>
                  </div>

                  <Link
                    to={`/posts/${post.id}`}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                  >
                    Ver detalle →
                  </Link>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {post.content}
                </p>

                {post.event_date && (
                  <p className="mt-2.5 text-xs font-medium text-indigo-700">
                    Fecha del evento: {formatDate(post.event_date)}
                  </p>
                )}

                {post.image_url && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                    <img
                      src={post.image_url}
                      alt="Imagen de la publicación"
                      className="max-h-96 w-full object-cover"
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}