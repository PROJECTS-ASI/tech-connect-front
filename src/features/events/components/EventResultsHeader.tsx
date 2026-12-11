
import { ArrowDownWideNarrow } from 'lucide-react'

interface EventResultsHeaderProps {
    totalCount: number
    openRegistrationsCount: number
}

function EventResultsHeader({
    totalCount,
    openRegistrationsCount,
}: EventResultsHeaderProps) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-[#102F61]">
                    {totalCount} concursos
                </h2>

                <span className="text-xs text-slate-400">
                    · {openRegistrationsCount} con inscripciones abiertas
                </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Más próximos primero</span>
                <ArrowDownWideNarrow size={14} />
            </div>
        </div>
    )
}

export default EventResultsHeader
