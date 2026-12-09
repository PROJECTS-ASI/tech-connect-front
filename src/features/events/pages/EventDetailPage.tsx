
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    MapPin,
    Users,
    Code2,
    ShieldCheck,
    ChartNoAxesCombined,
    PanelsTopLeft,
    Cloud,
    Terminal,
    Globe,
    CheckCircle2,
    Trophy,
    XCircle,
} from 'lucide-react'

import type { EventData } from '../types/EventData'
import { getEventById } from '../services/eventsService'
import {
    cancelRegistration,
    getRegisteredEventIds,
    registerForEvent,
} from '../services/registrationsService'


function formatDate(
    date: string | null | undefined,
    month: 'long' | 'short' = 'long'
): string {
    if (!date) return 'Fecha por confirmar'

    // Extraemos únicamente YYYY-MM-DD, tanto de fechas simples
    // como de timestamps provenientes de Supabase.
    const datePart = date.slice(0, 10)

    const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/)

    if (!match) return 'Fecha por confirmar'

    const [, year, monthNumber, day] = match

    const parsedDate = new Date(
        Number(year),
        Number(monthNumber) - 1,
        Number(day)
    )

    return parsedDate.toLocaleDateString('es-PE', {
        day: 'numeric',
        month,
        year: 'numeric',
    })
}


function getRegistrationStatus(start: string, end: string) {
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

    if (normalized.includes('web') || normalized.includes('desarrollo')) {
        return PanelsTopLeft
    }

    if (normalized.includes('cloud') || normalized.includes('nube')) {
        return Cloud
    }

    if (normalized.includes('programación')) return Terminal

    return Code2
}

function EventDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [event, setEvent] = useState<EventData | null>(null)
    const [registered, setRegistered] = useState(false)
    const [participantsCount, setParticipantsCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [registering, setRegistering] = useState(false)
    const [cancelling, setCancelling] = useState(false)
    const [showCancelModal, setShowCancelModal] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    // Carga el concurso y comprueba la inscripción.
    useEffect(() => {
        let isMounted = true

        async function loadEvent() {
            if (!id) {
                setEvent(null)
                setLoading(false)
                return
            }

            try {
                setLoading(true)
                setErrorMessage('')

                // Primero cargamos la información del concurso.
                const eventData = await getEventById(id)

                if (!isMounted) return

                if (!eventData) {
                    setEvent(null)
                    return
                }

                // La consulta de inscripciones es independiente.
                // Si falla, el detalle del concurso seguirá mostrándose.
                let isSaved = false

                try {
                    const registeredIds = await getRegisteredEventIds()
                    isSaved = registeredIds.includes(eventData.id)
                } catch (registrationError) {
                    console.info(
                        'No se pudo consultar la inscripción del usuario:',
                        registrationError
                    )
                }

                if (!isMounted) return

                setEvent(eventData)
                setRegistered(eventData.isRegistered || isSaved)

                setParticipantsCount(eventData.participantsCount)
            } catch (error) {
                console.error('Error al cargar el concurso:', error)

                if (isMounted) {
                    setEvent(null)
                    setErrorMessage(
                        'No fue posible cargar la información del concurso.'
                    )
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        loadEvent()

        return () => {
            isMounted = false
        }
    }, [id])

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100">
                <p className="text-sm text-slate-500">
                    Cargando información del concurso...
                </p>
            </main>
        )
    }

    if (errorMessage && !event) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-slate-800">
                        No se pudo cargar el concurso
                    </h1>

                    <p className="mt-2 text-sm text-red-600">
                        {errorMessage}
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate('/events')}
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Volver a concursos
                    </button>
                </div>
            </main>
        )
    }

    if (!event) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-100">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-slate-800">
                        Concurso no encontrado
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate('/events')}
                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Volver a concursos
                    </button>
                </div>
            </main>
        )
    }

    const EventIcon = getEventIcon(event.category)
    const isHackathon = event.type === 'HACKATHON'

    const status = getRegistrationStatus(
        event.registrationStart,
        event.registrationEnd
    )

    const isOpen = status === 'OPEN'
    const isUpcoming = status === 'UPCOMING'
    const isFinished = status === 'FINISHED'

    // Inscripción mediante Supabase.
    const handleRegistration = async () => {
        if (registered || !isOpen || registering) return

        try {
            setRegistering(true)
            setErrorMessage('')

            await registerForEvent(event.id)

            setRegistered(true)
            setParticipantsCount((previous) => previous + 1)
        } catch (error) {
            console.error('Error al realizar la inscripción:', error)

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'No fue posible completar la inscripción.'
            )
        } finally {
            setRegistering(false)
        }
    }

    // Cancelar inscripción mediante Supabase.
    const handleCancelRegistration = async () => {
        if (!registered || cancelling) return

        try {
            setCancelling(true)
            setErrorMessage('')

            await cancelRegistration(event.id)

            setRegistered(false)
            setParticipantsCount((previous) => Math.max(0, previous - 1))
            setShowCancelModal(false)
        } catch (error) {
            console.error('Error al cancelar la inscripción:', error)

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'No fue posible cancelar la inscripción.'
            )
            setShowCancelModal(false)
        } finally {
            setCancelling(false)
        }
    }

    const visibilityLabel =
        event.visibility === 'EXTERNO' ? 'Externo' : 'Interno'

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-8">
            <div className="mx-auto max-w-7xl">

                {/* Volver */}
                <button
                    type="button"
                    onClick={() => navigate('/events')}
                    className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                    <ArrowLeft size={16} />
                    Volver a concursos
                </button>

                {/* Breadcrumb */}
                <nav className="mb-5 text-sm text-slate-500">
                    Comunidad / Concursos / {event.title}
                </nav>

                {/* Banner principal */}
                <section className="flex flex-col justify-between gap-5 rounded-xl bg-[#102F60] p-6 text-white md:flex-row md:items-center">

                    <div className="flex items-center gap-5">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600">
                            <EventIcon size={38} strokeWidth={1.7} />
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-300">
                                {event.featured
                                    ? 'Destacado · Actividad disponible'
                                    : isHackathon
                                        ? 'Hackathon'
                                        : 'Actividad académica'}
                            </p>

                            <h1 className="text-2xl font-bold">
                                {event.title}
                            </h1>

                            <p className="mt-2 text-sm text-blue-100">
                                {event.content}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-4 text-xs text-blue-200">
                                <span className="flex items-center gap-1.5">
                                    <CalendarDays size={13} />
                                    {formatDate(event.event_date, 'short')}
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <Globe size={13} />
                                    {event.modality}
                                </span>

                                <span>
                                    Cierre: {formatDate(event.registrationEnd, 'short')}
                                </span>
                            </div>
                        </div>
                    </div>

                    <span
                        className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold ${
                            event.visibility === 'EXTERNO'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                        }`}
                    >
                        {visibilityLabel}
                    </span>
                </section>

                {/* Contenido principal */}
                <div className="mt-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">

                    {/* Información de actividad */}
                    <section className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">

                        <h2 className="mb-5 text-2xl font-bold text-slate-900">
                            {isHackathon
                                ? 'Desarrolla tu próxima gran idea'
                                : 'Demuestra tu talento'}
                        </h2>

                        <p className="mb-7 text-sm leading-7 text-slate-600">
                            {event.content}
                        </p>

                        <h3 className="mb-6 text-xl font-bold text-slate-800">
                            Información de la actividad
                        </h3>

                        <div className="space-y-6 text-sm">

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    01 · Tipo de actividad
                                </h4>
                                <p className="leading-6 text-slate-600">
                                    {isHackathon
                                        ? 'Hackathon: actividad enfocada en desarrollar soluciones mediante la colaboración y la innovación.'
                                        : 'Evento académico: actividad para demostrar habilidades y participar en experiencias tecnológicas.'}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    02 · Categoría
                                </h4>
                                <p className="leading-6 text-slate-600">
                                    {event.category}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    03 · Modalidad
                                </h4>
                                <p className="leading-6 text-slate-600">
                                    {event.modality}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    04 · Ubicación
                                </h4>
                                <p className="leading-6 text-slate-600">
                                    {event.location}
                                </p>
                            </div>

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    05 · Fecha de realización
                                </h4>
                                <p className="leading-6 text-slate-600">
                                    {formatDate(event.event_date)}
                                </p>
                            </div>

                            {event.technologies.length > 0 && (
                                <div>
                                    <h4 className="mb-3 font-bold text-slate-800">
                                        06 · Tecnologías y habilidades
                                    </h4>

                                    <div className="flex flex-wrap gap-2">
                                        {event.technologies.map((technology) => (
                                            <span
                                                key={technology}
                                                className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                                            >
                                                {technology}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <h4 className="mb-2 font-bold text-slate-800">
                                    07 · Tamaño del equipo
                                </h4>

                                <p className="leading-6 text-slate-600">
                                    {event.teamMin !== undefined && event.teamMax !== undefined
                                        ? `Equipos de ${event.teamMin} a ${event.teamMax} integrantes.`
                                        : 'Participación individual.'}
                                </p>
                            </div>

                        </div>
                    </section>

                    {/* Panel de inscripción */}
                    <aside className="h-fit rounded-xl border border-slate-100 bg-white p-6 shadow-sm">

                        <h3 className="mb-5 text-lg font-bold text-slate-800">
                            Información de inscripción
                        </h3>

                        <div className="space-y-4 text-sm text-slate-600">

                            <p>
                                <strong className="text-slate-800">Inicio:</strong>{' '}
                                {formatDate(event.registrationStart)}
                            </p>

                            <p>
                                <strong className="text-slate-800">Cierre:</strong>{' '}
                                {formatDate(event.registrationEnd)}
                            </p>

                            <p>
                                <strong className="text-slate-800">Evento:</strong>{' '}
                                {formatDate(event.event_date)}
                            </p>

                            <p className="flex items-center gap-2 pt-1">
                                <MapPin size={15} className="text-slate-400" />
                                {event.modality} · {event.location}
                            </p>
                        </div>

                        <div className="my-6 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-blue-600">
                                {participantsCount}
                            </span>

                            <span className="text-sm text-slate-500">
                                inscritos
                            </span>
                        </div>

                        <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
                            <Users size={15} />
                            {event.teamMin !== undefined && event.teamMax !== undefined
                                ? `Equipos de ${event.teamMin} a ${event.teamMax}`
                                : 'Participación individual'}
                        </div>

                        <button
                            type="button"
                            onClick={handleRegistration}
                            disabled={registered || !isOpen || registering}
                            className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                                registered
                                    ? 'cursor-default bg-emerald-100 text-emerald-800'
                                    : isOpen
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60'
                                        : 'cursor-not-allowed bg-slate-200 text-slate-500'
                            }`}
                        >
                            {registering ? (
                                'Registrando...'
                            ) : registered ? (
                                <>
                                    <CheckCircle2 size={17} />
                                    Inscrito
                                </>
                            ) : isUpcoming ? (
                                'Próximamente'
                            ) : isFinished ? (
                                'Inscripciones finalizadas'
                            ) : (
                                <>
                                    <Trophy size={16} />
                                    Inscribirme
                                </>
                            )}
                        </button>

                        {registered && !isFinished && (
                            <button
                                type="button"
                                onClick={() => setShowCancelModal(true)}
                                disabled={cancelling}
                                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
                            >
                                <XCircle size={15} />
                                {cancelling ? 'Cancelando...' : 'Cancelar inscripción'}
                            </button>
                        )}

                        {errorMessage && (
                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">
                                {errorMessage}
                            </p>
                        )}

                        <p className="mt-4 text-xs leading-5 text-slate-500">
                            {registered
                                ? 'Ya formas parte de esta convocatoria. Tu inscripción está registrada.'
                                : isUpcoming
                                    ? 'Las inscripciones todavía no han comenzado.'
                                    : isFinished
                                        ? 'El periodo de inscripción de esta actividad ha finalizado.'
                                        : 'Consulta la información de esta actividad antes de inscribirte.'}
                        </p>

                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <p className="flex items-center gap-2 text-xs text-slate-500">
                                <Clock3 size={14} />
                                {status === 'OPEN'
                                    ? 'Inscripciones abiertas'
                                    : status === 'UPCOMING'
                                        ? 'Próxima convocatoria'
                                        : 'Convocatoria finalizada'}
                            </p>
                        </div>
                    </aside>
                </div>

                {showCancelModal && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                        onClick={() => !cancelling && setShowCancelModal(false)}
                    >
                        <div
                            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                                <XCircle size={22} />
                            </div>
                            <h3 className="text-center text-lg font-bold text-slate-800">
                                ¿Cancelar inscripción?
                            </h3>
                            <p className="mt-2 text-center text-sm text-slate-500">
                                Dejarás de estar inscrito en <strong className="text-slate-700">{event.title}</strong>. Podrás volver a inscribirte mientras la convocatoria siga abierta.
                            </p>

                            <div className="mt-6 flex justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCancelModal(false)}
                                    disabled={cancelling}
                                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Volver
                                </button>

                                <button
                                    type="button"
                                    onClick={handleCancelRegistration}
                                    disabled={cancelling}
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {cancelling ? 'Cancelando...' : 'Sí, cancelar'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    )
}

export default EventDetailPage
