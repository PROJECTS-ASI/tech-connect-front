
import { Search, ChevronDown } from 'lucide-react'

export type EventTypeFilter = 'ALL' | 'EVENT' | 'HACKATHON'
export type EventStatus = 'ALL' | 'UPCOMING' | 'OPEN' | 'FINISHED'
export type EventModality = 'ALL' | 'Presencial' | 'Virtual'

export interface EventFiltersState {
    search: string
    type: EventTypeFilter
    status: EventStatus
    modality: EventModality
    category: string
}

interface EventFiltersProps {
    filters: EventFiltersState
    onChange: (filters: EventFiltersState) => void
    totalCount: number
}

const categories = [
    'Todos',
    'Desarrollo',
    'Ciberseguridad',
    'Datos e IA',
    'Cloud y redes',
    'Programación',
]

function EventFilters({
    filters,
    onChange,
    totalCount,
}: EventFiltersProps) {
    const updateFilter = (changes: Partial<EventFiltersState>) => {
        onChange({ ...filters, ...changes })
    }

    return (
        <section className="mb-6 rounded-xl border border-slate-100 bg-white p-4 shadow-sm">

            {/* Buscador y selectores */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_155px_175px_175px]">

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 transition focus-within:border-blue-400">
                    <Search size={17} className="shrink-0 text-slate-400" />

                    <input
                        type="text"
                        value={filters.search}
                        onChange={(e) => updateFilter({ search: e.target.value })}
                        placeholder="Buscar por nombre o tecnología"
                        aria-label="Buscar concursos"
                        className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                    />
                </div>

                {/* Tipo */}
                <div className="relative">
                    <select
                        value={filters.type}
                        onChange={(e) => updateFilter({
                            type: e.target.value as EventTypeFilter,
                        })}
                        aria-label="Filtrar por tipo"
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-9 text-xs text-slate-700 outline-none transition focus:border-blue-400"
                    >
                        <option value="ALL">Todos los tipos</option>
                        <option value="HACKATHON">Hackathons</option>
                        <option value="EVENT">Eventos</option>
                    </select>

                    <ChevronDown
                        size={14}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                {/* Estado */}
                <div className="relative">
                    <select
                        value={filters.status}
                        onChange={(e) => updateFilter({
                            status: e.target.value as EventStatus,
                        })}
                        aria-label="Filtrar por estado"
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-9 text-xs text-slate-700 outline-none transition focus:border-blue-400"
                    >
                        <option value="ALL">Todos los estados</option>
                        <option value="OPEN">Inscripciones abiertas</option>
                        <option value="UPCOMING">Próximamente</option>
                        <option value="FINISHED">Finalizados</option>
                    </select>

                    <ChevronDown
                        size={14}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                {/* Modalidad */}
                <div className="relative">
                    <select
                        value={filters.modality}
                        onChange={(e) => updateFilter({
                            modality: e.target.value as EventModality,
                        })}
                        aria-label="Filtrar por modalidad"
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-9 text-xs text-slate-700 outline-none transition focus:border-blue-400"
                    >
                        <option value="ALL">Todas las modalidades</option>
                        <option value="Presencial">Presencial</option>
                        <option value="Virtual">Virtual</option>
                    </select>

                    <ChevronDown
                        size={14}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>
            </div>

            {/* Categorías */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[10px] font-medium text-slate-500">
                    Explora por área
                </span>

                {categories.map((category) => {
                    const isActive = filters.category === category

                    return (
                        <button
                            key={category}
                            type="button"
                            onClick={() => updateFilter({ category })}
                            aria-pressed={isActive}
                            className={`rounded-md px-3 py-1.5 text-[10px] font-medium transition ${
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600'
                            }`}
                        >
                            {category === 'Todos'
                                ? `Todos (${totalCount})`
                                : category}
                        </button>
                    )
                })}
            </div>
        </section>
    )
}

export default EventFilters
