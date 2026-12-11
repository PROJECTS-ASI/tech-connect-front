
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    UsersRound,
    ArrowRight,
    CircleHelp,
    Ticket,
    ArrowLeft,
    X,
} from 'lucide-react'

import type { EventData } from '../types/EventData'
import { getEvents } from '../services/eventsService'
import { getRegisteredEventIds } from '../services/registrationsService'

import EventCard from '../components/EventCard'
import FeaturedEvent from '../components/FeaturedEvent'
import EventFilters, {
    type EventFiltersState,
} from '../components/EventFilters'
import EventResultsHeader from '../components/EventResultsHeader'

function getRegistrationStatus(start: string, end: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const startDate = new Date(`${start.slice(0, 10)}T00:00:00`)
    const endDate = new Date(`${end.slice(0, 10)}T23:59:59`)

    if (today < startDate) return 'UPCOMING'
    if (today <= endDate) return 'OPEN'

    return 'FINISHED'
}

function matchesCategory(
    category: string,
    eventCategory: string,
    technologies: string[]
) {
    if (category === 'Todos') return true

    const searchableText = [
        eventCategory,
        ...technologies,
    ].join(' ').toLowerCase()

    const categoryKeywords: Record<string, string[]> = {
        Desarrollo: [
            'desarrollo',
            'web',
            'frontend',
            'backend',
            'react',
            'javascript',
            'html',
            'css',
        ],
        Ciberseguridad: [
            'ciberseguridad',
            'seguridad',
            'ctf',
            'hacking',
        ],
        'Datos e IA': [
            'datos',
            'inteligencia artificial',
            'machine learning',
            'python',
            'ia',
        ],
        'Cloud y redes': [
            'cloud',
            'nube',
            'redes',
            'devops',
        ],
        Programación: [
            'programación',
            'python',
            'javascript',
            'java',
            'react',
            'código',
        ],
    }

    const keywords = categoryKeywords[category] ?? [
        category.toLowerCase(),
    ]

    return keywords.some((keyword) =>
        searchableText.includes(keyword)
    )
}

function EventsPage() {
    const navigate = useNavigate()

    const [events, setEvents] = useState<EventData[]>([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    const [showMyRegistrations, setShowMyRegistrations] = useState(false)
    const [showHowToModal, setShowHowToModal] = useState(false)

    const [filters, setFilters] = useState<EventFiltersState>({
        search: '',
        type: 'ALL',
        status: 'ALL',
        modality: 'ALL',
        category: 'Todos',
    })

    // Carga los eventos y las inscripciones desde Supabase.
    useEffect(() => {
        let isMounted = true

        async function loadEvents() {
            try {
                setLoading(true)
                setErrorMessage('')

                // Cargamos catálogo e inscripciones del usuario en paralelo.
                // Si falla la consulta de inscripciones, el catálogo sigue disponible.
                const [data, registeredIds] = await Promise.all([
                    getEvents(),
                    getRegisteredEventIds().catch((registrationError) => {
                        console.warn(
                            'No se pudieron cargar las inscripciones:',
                            registrationError
                        )
                        return [] as string[]
                    }),
                ])

                if (!isMounted) return

                const registeredSet = new Set(registeredIds)
                const eventsWithRegistrations = data.map((event) => ({
                    ...event,
                    isRegistered:
                        event.isRegistered || registeredSet.has(event.id),
                }))

                setEvents(eventsWithRegistrations)
            } catch (error) {
                console.error('Error al cargar eventos:', error)

                if (isMounted) {
                    setErrorMessage(
                        'No fue posible cargar los concursos. Inténtalo nuevamente.'
                    )
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        loadEvents()

        return () => {
            isMounted = false
        }
    }, [])

    // Determina qué concursos se mostrarán.
    const eventsToShow = useMemo(() => {
        if (showMyRegistrations) {
            return events.filter((event) => event.isRegistered)
        }

        return events
    }, [showMyRegistrations, events])

    // Muestra en el banner superior el evento abierto más próximo por fecha (o el más cercano disponible).
    const featuredEvent = useMemo(() => {
        const openEvent = events.find(
            (event) =>
                getRegistrationStatus(event.registrationStart, event.registrationEnd) === 'OPEN'
        )
        if (openEvent) return openEvent

        const upcomingEvent = events.find(
            (event) =>
                getRegistrationStatus(event.registrationStart, event.registrationEnd) === 'UPCOMING'
        )
        return upcomingEvent ?? events[0]
    }, [events])

    // Aplica los filtros al catálogo o a las inscripciones.
    const filteredEvents = useMemo(() => {
        const searchTerm = filters.search.trim().toLowerCase()

        return eventsToShow
            .filter((event) => {
                const searchableText = [
                    event.title,
                    event.content,
                    event.category ?? '',
                    event.location,
                    ...(event.technologies ?? []),
                ].join(' ').toLowerCase()

                const matchesSearch =
                    !searchTerm || searchableText.includes(searchTerm)

                const matchesType =
                    filters.type === 'ALL' || event.type === filters.type

                const matchesStatus =
                    filters.status === 'ALL' ||
                    getRegistrationStatus(
                        event.registrationStart,
                        event.registrationEnd
                    ) === filters.status

                const matchesModality =
                    filters.modality === 'ALL' ||
                    event.modality === filters.modality

                const matchesSelectedCategory = matchesCategory(
                    filters.category,
                    event.category ?? '',
                    event.technologies ?? []
                )

                return (
                    matchesSearch &&
                    matchesType &&
                    matchesStatus &&
                    matchesModality &&
                    matchesSelectedCategory
                )
            })
    }, [filters, eventsToShow])

    // Cuenta las convocatorias abiertas.
    const openRegistrationsCount = eventsToShow.filter((event) => {
        return getRegistrationStatus(
            event.registrationStart,
            event.registrationEnd
        ) === 'OPEN'
    }).length

    // Cambia entre catálogo e inscripciones.
    const toggleMyRegistrations = () => {
        setShowMyRegistrations((previous) => !previous)

        setFilters({
            search: '',
            type: 'ALL',
            status: 'ALL',
            modality: 'ALL',
            category: 'Todos',
        })
    }

    const clearFilters = () => {
        setFilters({
            search: '',
            type: 'ALL',
            status: 'ALL',
            modality: 'ALL',
            category: 'Todos',
        })
    }

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-8">
            <div className="mx-auto max-w-7xl">

                {/* Encabezado */}
                <header className="mb-5">
                    <div className="mb-2 text-xs text-slate-400">
                        Comunidad / Concursos
                        {showMyRegistrations && ' / Mis inscripciones'}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-[#102F61]">
                                {showMyRegistrations
                                    ? 'Mis inscripciones'
                                    : 'Concursos'}
                            </h1>

                            <p className="mt-2 text-xs text-slate-500">
                                {showMyRegistrations
                                    ? 'Consulta los concursos en los que estás participando.'
                                    : 'Explora concursos, encuentra tu equipo y aprende haciendo.'}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={toggleMyRegistrations}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                        >
                            {showMyRegistrations ? (
                                <>
                                    <ArrowLeft size={15} />
                                    Volver a concursos
                                </>
                            ) : (
                                <>
                                    <Ticket size={15} />
                                    Mis inscripciones
                                </>
                            )}
                        </button>
                    </div>
                </header>

                {/* Banner destacado */}
                {!showMyRegistrations && featuredEvent && !loading && (
                    <section className="mb-5">
                        <FeaturedEvent
                            event={featuredEvent}
                            onClick={(eventId: string) =>
                                navigate(`/events/${eventId}`)
                            }
                        />
                    </section>
                )}

                {/* Filtros */}
                <EventFilters
                    filters={filters}
                    onChange={setFilters}
                    totalCount={eventsToShow.length}
                />

                {/* Resultados */}
                <section>
                    {!loading && !errorMessage && (
                        <EventResultsHeader
                            totalCount={filteredEvents.length}
                            openRegistrationsCount={openRegistrationsCount}
                        />
                    )}

                    {loading ? (
                        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                            <p className="text-sm text-slate-500">
                                Cargando concursos...
                            </p>
                        </div>
                    ) : errorMessage ? (
                        <div className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
                            <p className="text-sm text-red-600">
                                {errorMessage}
                            </p>

                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                Reintentar
                            </button>
                        </div>
                    ) : filteredEvents.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {filteredEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    event={event}
                                    onClick={(eventId: string) =>
                                        navigate(`/events/${eventId}`)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                            <h3 className="text-sm font-semibold text-slate-700">
                                {showMyRegistrations
                                    ? 'Todavía no tienes inscripciones'
                                    : 'No encontramos concursos'}
                            </h3>

                            <p className="mt-2 text-xs text-slate-500">
                                {showMyRegistrations
                                    ? 'Cuando te inscribas en un concurso, aparecerá aquí.'
                                    : 'Prueba modificando la búsqueda o los filtros seleccionados.'}
                            </p>

                            <button
                                type="button"
                                onClick={
                                    showMyRegistrations
                                        ? toggleMyRegistrations
                                        : clearFilters
                                }
                                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                {showMyRegistrations
                                    ? 'Explorar concursos'
                                    : 'Limpiar filtros'}
                            </button>
                        </div>
                    )}
                </section>

                {/* Pie de resultados */}
                {!loading && !errorMessage && (
                    <section className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                            Mostrando {filteredEvents.length} de {eventsToShow.length}{' '}
                            {showMyRegistrations ? 'inscripciones' : 'concursos'}
                        </p>

                        <button
                            type="button"
                            onClick={() => setShowHowToModal(true)}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                        >
                            <CircleHelp size={15} />
                            Cómo participar
                        </button>
                    </section>
                )}

                {/* Orientación para encontrar equipo */}
                {!showMyRegistrations && !loading && (
                    <section className="mt-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <UsersRound
                                size={19}
                                className="mt-0.5 shrink-0 text-blue-600"
                            />

                            <div>
                                <h3 className="text-sm font-semibold text-slate-800">
                                    ¿Tienes ganas de participar, pero aún no tienes equipo?
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                    Presenta tu idea y conecta con estudiantes de otras especialidades.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/discover')}
                            className="flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                        >
                            Buscar en la comunidad
                            <ArrowRight size={14} />
                        </button>
                    </section>
                )}

            </div>

            {showHowToModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setShowHowToModal(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-[#102F61]">
                                <CircleHelp size={20} className="text-blue-600" />
                                <h2 className="text-base font-bold">¿Cómo participar?</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowHowToModal(false)}
                                className="text-slate-400 hover:text-slate-600 transition"
                                aria-label="Cerrar"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <ol className="space-y-3 text-xs leading-relaxed text-slate-600">
                            <li className="flex gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">1</span>
                                <span>Selecciona el <strong>evento o hackathon</strong> de tu interés que tenga las inscripciones abiertas.</span>
                            </li>
                            <li className="flex gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">2</span>
                                <span>Revisa sus fechas, modalidad, tecnologías y tamaño de equipo en el detalle.</span>
                            </li>
                            <li className="flex gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">3</span>
                                <span>Haz clic en el botón <strong>«Inscribirme»</strong> y listo. Podrás consultar o cancelar tu registro en <strong>Mis inscripciones</strong>.</span>
                            </li>
                        </ol>

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowHowToModal(false)}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                            >
                                Entendido
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </main>
    )
}

export default EventsPage
