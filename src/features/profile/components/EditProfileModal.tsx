import { useEffect, useState, type FormEvent } from 'react';
import type { User } from '../../../types/UserModel';
import type { UpdateProfileInput } from '../services/profileService';

interface EditProfileModalProps {
  isOpen: boolean;
  profile: User;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (data: UpdateProfileInput) => Promise<boolean>;
}

export function EditProfileModal({
  isOpen,
  profile,
  submitting,
  onClose,
  onSubmit,
}: EditProfileModalProps) {
  const [firstName, setFirstName] = useState(profile.first_name);
  const [lastName, setLastName] = useState(profile.last_name);
  const [academicCycle, setAcademicCycle] = useState(profile.academic_cycle ?? '');
  const [biography, setBiography] = useState(profile.biography ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFirstName(profile.first_name);
      setLastName(profile.last_name);
      setAcademicCycle(profile.academic_cycle ?? '');
      setBiography(profile.biography ?? '');
      setFormError(null);
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Nombres y apellidos son obligatorios.');
      return;
    }

    if (biography.length > 500) {
      setFormError('La biografía no puede superar los 500 caracteres.');
      return;
    }

    const ok = await onSubmit({
      first_name: firstName,
      last_name: lastName,
      academic_cycle: academicCycle,
      biography,
    });

    if (ok) {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
      onClick={() => !submitting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 id="edit-profile-title" className="text-lg font-bold text-slate-900">
            Editar información personal
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-first-name"
                className="block text-sm font-medium text-slate-700"
              >
                Nombres *
              </label>
              <input
                id="edit-first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                disabled={submitting}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="edit-last-name"
                className="block text-sm font-medium text-slate-700"
              >
                Apellidos *
              </label>
              <input
                id="edit-last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                disabled={submitting}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-academic-cycle"
              className="block text-sm font-medium text-slate-700"
            >
              Ciclo académico o estado (opcional)
            </label>
            <input
              id="edit-academic-cycle"
              type="text"
              placeholder="Ej. IV Ciclo o Egresado 2026"
              value={academicCycle}
              onChange={(e) => setAcademicCycle(e.target.value)}
              disabled={submitting}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="edit-biography"
                className="block text-sm font-medium text-slate-700"
              >
                Biografía
              </label>
              <span className="text-xs text-slate-400">{biography.length}/500</span>
            </div>
            <textarea
              id="edit-biography"
              rows={4}
              maxLength={500}
              placeholder="Cuéntale a la comunidad sobre tus intereses, proyectos o especialidad..."
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              disabled={submitting}
              className="mt-1 w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
