
import type { EventData } from '../data/eventsData'

interface EventCardProps {
    event: EventData
    onClick: (eventId: string) => void
}

function EventCard({ event, onClick }: EventCardProps) {
    const isHackathon = event.type === 'HACKATHON'

    const formattedDate = event.event_date
        ? new Date(`${event.event_date}T00:00:00`).toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : 'Fecha por confirmar'

    return (
        <article
            onClick={() => onClick(event.id)}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
            <div className="mb-4 flex items-center justify-between">
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isHackathon
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                    }`}
                >
                    {isHackathon ? 'Hackathon' : 'Evento'}
                </span>

                {event.featured && (
                    <span className="text-xs font-semibold text-amber-600">
                        ★ Destacado
                    </span>
                )}
            </div>

            <h3 className="mb-2 text-lg font-bold text-slate-900">
                {event.title}
            </h3>

            <p className="mb-4 text-sm leading-relaxed text-slate-600">
                {event.content}
            </p>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                <p>📅 {formattedDate}</p>
                <p>📍 {event.modality} · {event.location}</p>
                <p>👥 {event.participantsCount} inscritos</p>
            </div>

            <div className="mt-5">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        onClick(event.id)
                    }}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    Ver detalles
                </button>
            </div>
        </article>
    )
}

export default EventCard
