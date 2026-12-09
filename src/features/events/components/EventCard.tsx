
import {
    Bookmark,
    CalendarDays,
    Clock3,
    Code2,
    ShieldCheck,
    ChartNoAxesCombined,
    PanelsTopLeft,
    Cloud,
    Terminal,
} from 'lucide-react'

import type { EventData } from '../types/EventData'

interface EventCardProps {
    event: EventData
    onClick: (eventId: string) => void
}


function formatDate(date: string) {
    if (!date) return 'Fecha por confirmar'

    const datePart = date.slice(0, 10)
    const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/)

    if (!match) return 'Fecha por confirmar'

    const [, year, month, day] = match

    const parsedDate = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    )

    return parsedDate.toLocaleDateString('es-PE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}


function getStatus(start: string, end: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const startDate = new Date(`${start.slice(0, 10)}T00:00:00`)
    const endDate = new Date(`${end.slice(0, 10)}T23:59:59`)

    if (today < startDate) return 'UPCOMING'
    if (today <= endDate) return 'OPEN'

    return 'FINISHED'
}

function getEventIcon(category?: string) {
    const normalized = category?.toLowerCase() ?? ''

    if (normalized.includes('seguridad')) return ShieldCheck
    if (normalized.includes('datos')) return ChartNoAxesCombined
    if (normalized.includes('web') || normalized.includes('desarrollo')) return PanelsTopLeft
    if (normalized.includes('nube')) return Cloud
    if (normalized.includes('programación')) return Terminal

    return Code2
}

function EventCard({ event, onClick }: EventCardProps) {
    const status = getStatus(
        event.registrationStart,
        event.registrationEnd
    )

    const EventIcon = getEventIcon(event.category)

    // Estado de la convocatoria
    const isFinished = status === 'FINISHED'
    const isUpcoming = status === 'UPCOMING'

    // Estado de participación del usuario
    const isRegistered = event.isRegistered

    // Control del botón de inscripción
    const isDisabled = isRegistered || isUpcoming || isFinished

    // La etiqueta depende exclusivamente de las fechas
    const statusLabel = isFinished
        ? 'Finalizado'
        : isUpcoming
            ? 'Próximamente'
            : 'Inscripciones abiertas'

    // El botón depende del estado de participación y convocatoria
    const buttonLabel = isRegistered
        ? '✓ Inscrito'
        : isUpcoming
            ? 'Próximamente'
            : isFinished
                ? 'Finalizado'
                : 'Inscribirme'

    return (
        <article className="flex h-full min-h-[285px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">

            {/* Encabezado azul */}
            <div className="flex h-[49px] shrink-0 items-center justify-between bg-[#EAF2FF] px-3">

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-blue-600">
                    <EventIcon size={18} strokeWidth={1.8} />
                </div>

                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-blue-600">
                    {event.edition}
                </span>

                <button
                    type="button"
                    aria-label="Guardar concurso"
                    className="rounded p-1 text-slate-500 transition hover:bg-white hover:text-blue-600"
                    onClick={(e) => e.currentTarget.classList.toggle('text-blue-600')}
                >
                    <Bookmark size={15} strokeWidth={1.7} />
                </button>
            </div>

            {/* Contenido */}
            <div className="flex flex-1 flex-col p-3">

                {/* Tipo de actividad y estado de la convocatoria */}
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <span
                        className={`inline-flex rounded px-2 py-1 text-[9px] font-semibold ${
                            event.type === 'HACKATHON'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-sky-50 text-sky-700'
                        }`}
                    >
                        {event.type === 'HACKATHON' ? 'Hackathon' : 'Evento'}
                    </span>

                    <span
                        className={`inline-flex rounded px-2 py-1 text-[9px] font-medium ${
                            status === 'OPEN'
                                ? 'bg-emerald-50 text-emerald-700'
                                : isUpcoming
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                        {statusLabel}
                    </span>
                </div>

                {/* Participantes */}
                <div className="mb-2 flex items-center gap-2 text-[10px]">
                    <span className="font-semibold text-blue-700">
                        {event.visibility === 'EXTERNO' ? 'Externo' : 'Interno'}
                    </span>

                    <span className="font-semibold text-slate-800">
                        {event.participantsCount}
                    </span>

                    <span className="text-slate-500">inscritos</span>
                </div>

                {/* Categoría */}
                <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    {event.category}
                </p>

                {/* Título */}
                <h3 className="mb-2 line-clamp-2 min-h-[36px] text-[13px] font-bold leading-[18px] text-[#102F61]">
                    {event.title}
                </h3>

                {/* Descripción */}
                <p className="mb-2 line-clamp-2 min-h-[30px] text-[9px] leading-[15px] text-slate-500">
                    {event.content}
                </p>

                {/* Tecnologías */}
                <div className="mb-2 flex min-h-[19px] flex-wrap gap-1">
                    {event.technologies.slice(0, 3).map((technology) => (
                        <span
                            key={technology}
                            className="rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-medium text-blue-600"
                        >
                            {technology}
                        </span>
                    ))}
                </div>

                {/* Fechas */}
                <div className="mt-auto border-t border-slate-100 pt-2">

                    <div className="flex items-center justify-between gap-2 text-[9px] text-slate-600">
                        <div className="flex items-center gap-1.5">
                            <CalendarDays size={12} className="shrink-0 text-slate-500" />
                            <span>
                                {event.event_date
                                    ? formatDate(event.event_date)
                                    : 'Fecha por confirmar'}
                            </span>
                        </div>

                        <span className="shrink-0 text-slate-400">
                            {event.teamMin !== undefined && event.teamMax !== undefined
                                ? `Equipos de ${event.teamMin} a ${event.teamMax}`
                                : 'Individual'}
                        </span>
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 text-[9px] text-slate-600">
                        <Clock3 size={12} className="shrink-0 text-slate-500" />
                        <span>
                            Inicio: {formatDate(event.registrationStart)}
                            {' · '}
                            Cierre: {formatDate(event.registrationEnd)}
                        </span>
                    </div>
                </div>

                {/* Acciones */}
                <div className="mt-2 flex items-center justify-between gap-2">

                    <button
                        type="button"
                        onClick={() => onClick(event.id)}
                        className="rounded-md border border-slate-200 px-3 py-1.5 text-[10px] font-medium text-blue-600 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                        Ver bases
                    </button>

                    <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onClick(event.id)}
                        className={`rounded-md px-3 py-1.5 text-[10px] font-semibold transition ${
                            isDisabled
                                ? 'cursor-not-allowed bg-emerald-50 text-emerald-700'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                        {buttonLabel}
                    </button>

                </div>
            </div>
        </article>
    )
}

export default EventCard
