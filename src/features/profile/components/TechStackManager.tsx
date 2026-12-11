import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

interface TechStackManagerProps {
  techStack: string[];
  isOwnProfile: boolean;
  mutating: boolean;
  onAddTech: (tech: string) => Promise<boolean>;
  onRemoveTech: (tech: string) => Promise<boolean>;
}

export function TechStackManager({
  techStack,
  isOwnProfile,
  mutating,
  onAddTech,
  onRemoveTech,
}: TechStackManagerProps) {
  const [newTech, setNewTech] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTech.trim()) return;
    const ok = await onAddTech(newTech);
    if (ok) {
      setNewTech('');
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-[#102F60]">Stack tecnológico</h2>

        {isOwnProfile && (
          <form onSubmit={handleAdd} className="flex w-full gap-2 sm:w-auto">
            <input
              type="text"
              value={newTech}
              onChange={(e) => setNewTech(e.target.value)}
              placeholder="Ej. React, TypeScript, Python..."
              disabled={mutating}
              maxLength={35}
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-56"
            />
            <button
              type="submit"
              disabled={mutating || !newTech.trim()}
              className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Agregar
            </button>
          </form>
        )}
      </div>

      <div className="mt-3">
        {techStack.length === 0 ? (
          <p className="text-xs italic text-slate-400">
            {isOwnProfile
              ? 'Aún no has agregado tecnologías a tu perfil.'
              : 'No se han registrado tecnologías todavía.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600"
              >
                <Link
                  to={`/search?q=${encodeURIComponent(tech)}`}
                  className="hover:underline"
                >
                  {tech}
                </Link>
                {isOwnProfile && (
                  <button
                    type="button"
                    disabled={mutating}
                    onClick={() => void onRemoveTech(tech)}
                    aria-label={`Eliminar ${tech}`}
                    title={`Eliminar ${tech}`}
                    className="rounded text-blue-400 transition hover:text-red-600 disabled:opacity-40"
                  >
                    ✕
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
