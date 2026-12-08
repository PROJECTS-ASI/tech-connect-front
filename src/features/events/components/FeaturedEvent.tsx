
import { Trophy, ArrowRight } from 'lucide-react'
import type { EventData } from '../types/EventData'

interface FeaturedEventProps {
    event: EventData
    onClick: (eventId: string) => void
}

function formatDate(date: string | null | undefined) {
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

function FeaturedEvent({ event, onClick }: FeaturedEventProps) {
    return (
        <section className="flex flex-col gap-5 rounded-xl bg-[#102F61] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">

            <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-white text-blue-500">
                    <Trophy size={32} strokeWidth={1.5} />
                </div>

                <div className="min-w-0">
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-blue-400">
                        Destacado · {event.type === 'HACKATHON' ? 'Hackathon' : 'Evento'}
                    </p>

                    <h2 className="text-lg font-bold leading-tight sm:text-xl">
                        {event.title}
                    </h2>

                    <p className="mt-2 text-xs leading-relaxed text-blue-100">
                        {event.content}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-blue-100">
                        <span>
                            {event.event_date
                                ? formatDate(event.event_date)
                                : 'Fecha por confirmar'}
                        </span>

                        <span>· {event.modality}</span>

                        <span className="text-blue-300">
                            Cierre: {formatDate(event.registrationEnd)}
                        </span>
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={() => onClick(event.id)}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
                <ArrowRight size={16} />
                Conocer el reto
            </button>

        </section>
    )
}

export default FeaturedEvent
