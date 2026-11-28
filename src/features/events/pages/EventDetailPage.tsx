
import { useNavigate, useParams } from 'react-router-dom'
import { eventsData } from '../data/eventsData'

function EventDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    // Buscar el evento según el ID de la URL
    const event = eventsData.find((item) => item.id === id)

    // Si el evento no existe
    if (!event) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-slate-800">
                        Evento no encontrado
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate('/events')}
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Volver a eventos
                    </button>
                </div>
            </main>
        )
    }

    // Formatear fecha del evento
    const formattedDate = event.event_date
        ? new Date(`${event.event_date}T00:00:00`).toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : 'Fecha por confirmar'

    // Formatear fecha de cierre de inscripción
    const registrationEnd = new Date(`${event.registrationEnd}T00:00:00`)
        .toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })

    const registrationStart = new Date(`${event.registrationStart}T00:00:00`)
        .toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })

    const isHackathon = event.type === 'HACKATHON'

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-8">
            <div className="mx-auto max-w-7xl">

                {/* Volver al listado */}
                <button
                    type="button"
                    onClick={() => navigate('/events')}
                    className="mb-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                >
                    ← Volver a eventos
                </button>

                {/* Ruta de navegación */}
                <p className="mb-5 text-sm text-slate-500">
                    Eventos / {isHackathon ? 'Hackathons' : 'Concursos'} / {event.title}
                </p>

                {/* Banner principal */}
                <section className="flex flex-col items-start justify-between gap-5 rounded-xl bg-[#102F60] p-6 text-white md:flex-row md:items-center">

                    <div className="flex items-center gap-5">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white text-4xl text-blue-700">
                            {isHackathon ? '🏆' : '🎯'}
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-300">
                                {event.featured
                                    ? 'Destacado · Actividad disponible'
                                    : 'Actividad académica'}
                            </p>

                            <h1 className="text-2xl font-bold">
                                {event.title}
                            </h1>

                            <p className="mt-2 text-sm text-blue-100">
                                {event.content}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-4 text-xs text-blue-200">
                                <span>{formattedDate} · {event.modality}</span>
                                <span>Cierre: {registrationEnd}</span>
                            </div>
                        </div>
                    </div>

                    <span className="rounded-md bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                        Interno
                    </span>

                </section>

                {/* Contenido del evento */}
                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">

                    {/* Columna izquierda: descripción y bases */}
                    <section className="rounded-xl bg-white p-6 shadow-sm">

                        <h2 className="mb-5 text-2xl font-bold text-slate-900">
                            {isHackathon
                                ? 'Desarrolla tu próxima gran idea'
                                : 'Demuestra tu talento'}
                        </h2>

                        <p className="mb-6 text-sm leading-7 text-slate-600">
                            {event.content}
                        </p>

                        <h3 className="mb-5 text-xl font-bold text-slate-800">
                            Información de la actividad
                        </h3>

                        <div className="space-y-5 text-sm text-slate-600">

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    01 · Tipo de actividad
                                </h4>
                                <p className="leading-6">
                                    {isHackathon
                                        ? 'Hackathon: actividad enfocada en desarrollar soluciones mediante la colaboración y la innovación.'
                                        : 'Evento académico: actividad para demostrar habilidades y participar en experiencias tecnológicas.'}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    02 · Modalidad
                                </h4>
                                <p className="leading-6">
                                    {event.modality}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    03 · Ubicación
                                </h4>
                                <p className="leading-6">
                                    {event.location}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    04 · Fecha de realización
                                </h4>
                                <p className="leading-6">
                                    {formattedDate}
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* Columna derecha: inscripciones */}
                    <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">

                        <h3 className="mb-5 text-lg font-bold text-slate-800">
                            Información de inscripción
                        </h3>

                        <div className="space-y-3 text-sm text-slate-600">
                            <p>
                                <strong>Inicio:</strong> {registrationStart}
                            </p>

                            <p>
                                <strong>Cierre:</strong> {registrationEnd}
                            </p>

                            <p>
                                <strong>Evento:</strong> {formattedDate}
                            </p>

                            <p className="pt-2">
                                {event.modality} · {event.location}
                            </p>
                        </div>

                        <div className="my-6 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-blue-600">
                                {event.participantsCount}
                            </span>

                            <span className="text-sm text-slate-500">
                                inscritos
                            </span>
                        </div>

                        <button
                            type="button"
                            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            Inscribirme
                        </button>

                        <p className="mt-4 text-xs leading-5 text-slate-500">
                            Consulta la información de esta actividad antes
                            de inscribirte. Los datos de inscripción todavía
                            son demostrativos.
                        </p>

                    </aside>

                </div>
            </div>
        </main>
    )
}

export default EventDetailPage
