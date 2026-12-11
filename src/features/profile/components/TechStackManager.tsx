import { useState, type FormEvent } from 'react';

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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Stack tecnológico</h2>
        <span className="text-xs font-medium text-slate-500">{techStack.length}</span>
      </div>

      {isOwnProfile && (
        <form onSubmit={handleAdd} className="mt-3.5 flex gap-2">
          <input
            type="text"
            value={newTech}
            onChange={(e) => setNewTech(e.target.value)}
            placeholder="Ej. TypeScript, Spring Boot, SQL..."
            disabled={mutating}
            maxLength={35}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={mutating || !newTech.trim()}
            className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Agregar
          </button>
        </form>
      )}

      <div className="mt-4">
        {techStack.length === 0 ? (
          <p className="text-sm italic text-slate-400">
            {isOwnProfile
              ? 'Aún no has agregado tecnologías a tu perfil.'
              : 'No se han registrado tecnologías todavía.'}
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-200"
              >
                <span>{tech}</span>
                {isOwnProfile && (
                  <button
                    type="button"
                    disabled={mutating}
                    onClick={() => void onRemoveTech(tech)}
                    aria-label={`Eliminar ${tech}`}
                    title={`Eliminar ${tech}`}
                    className="rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-red-600 disabled:opacity-40"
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