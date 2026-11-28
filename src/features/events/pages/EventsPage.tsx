
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventsData } from '../data/eventsData'
import EventCard from '../components/EventCard'

type EventFilter = 'ALL' | 'EVENT' | 'HACKATHON'

function EventsPage() {
    const [filter, setFilter] = useState<EventFilter>('ALL')
    const navigate = useNavigate()

    const filteredEvents = eventsData.filter((event) => {
        return filter === 'ALL' || event.type === filter
    })

    return (
        <main className="min-h-screen bg-slate-100 px-6 py-10">
            <div className="mx-auto max-w-7xl">

                <header className="mb-8">
                    <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        Tech-Connect
                    </span>

                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                        Eventos y Hackathons
                    </h1>

                    <p className="mt-2 text-slate-600">
                        Descubre actividades, participa y demuestra tu talento.
                    </p>
                </header>

                <section className="mb-8 flex flex-wrap gap-3">
                    <button
                        onClick={() => setFilter('ALL')}
                        className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                            filter === 'ALL'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Todos
                    </button>

                    <button
                        onClick={() => setFilter('EVENT')}
                        className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                            filter === 'EVENT'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Eventos
                    </button>

                    <button
                        onClick={() => setFilter('HACKATHON')}
                        className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                            filter === 'HACKATHON'
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-slate-700 hover:bg-slate-200'
                        }`}
                    >
                        Hackathons
                    </button>
                </section>

                <section>
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-900">
                            Actividades disponibles
                        </h2>

                        <span className="text-sm text-slate-500">
                            {filteredEvents.length} actividades
                        </span>
                    </div>

                    {filteredEvents.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {filteredEvents.map((event) => (
                                <EventCard
                                    key={event.id}
                                    event={event}
                                    onClick={(eventId) =>
                                        navigate(`/events/${eventId}`)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl bg-white p-10 text-center">
                            <p className="text-slate-600">
                                No hay actividades disponibles en esta categoría.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </main>
    )
}

export default EventsPage
