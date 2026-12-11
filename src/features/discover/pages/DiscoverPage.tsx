import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, X } from 'lucide-react'
import { getDiscoverUsers, type DiscoverUser } from '../services/discoverService'
import FollowButton from '../../follows/components/FollowButton'
import { followUser, unfollowUser } from '../../follows/services/followService'

function getCommonTechLabel(commonTechs: string[]): string {
    if (commonTechs.length > 1) {
        return `${commonTechs.length} tecnologías en común`
    }
    if (commonTechs.length === 1) {
        return `${commonTechs[0]} en común`
    }
    return 'Miembro de la comunidad'
}

function DiscoverPage() {
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [myTechStack, setMyTechStack] = useState<string[]>([])
    const [followingIds, setFollowingIds] = useState<Set<string>>(new Set())
    const [suggestions, setSuggestions] = useState<DiscoverUser[]>([])
    const [selectedTech, setSelectedTech] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        async function loadDiscover() {
            try {
                setLoading(true)
                setErrorMessage('')

                const result = await getDiscoverUsers()
                setCurrentUserId(result.currentUserId)
                setMyTechStack(result.myTechStack)
                setFollowingIds(result.followingIds)
                setSuggestions(result.suggestions)
            } catch (error) {
                console.error('Error al cargar sugerencias de personas:', error)
                setErrorMessage('No se pudieron cargar las sugerencias de personas.')
            } finally {
                setLoading(false)
            }
        }

        loadDiscover()
    }, [])

    // Si el usuario aún no tiene tech_stack, ofrecer tecnologías populares de las sugerencias para filtrar
    const filterTechs = useMemo(() => {
        if (myTechStack.length > 0) return myTechStack

        const counts = new Map<string, number>()
        for (const person of suggestions) {
            for (const tech of person.tech_stack) {
                counts.set(tech, (counts.get(tech) ?? 0) + 1)
            }
        }

        return Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([tech]) => tech)
    }, [myTechStack, suggestions])

    const filteredSuggestions = useMemo(() => {
        if (!selectedTech) return suggestions

        const normalizedSelected = selectedTech.trim().toLowerCase()
        return suggestions.filter((person) =>
            person.tech_stack.some((tech) => tech.trim().toLowerCase() === normalizedSelected)
        )
    }, [suggestions, selectedTech])

    async function handleToggleFollow(targetUserId: string, nextFollowing: boolean) {
        if (nextFollowing) {
            await followUser(targetUserId, currentUserId ?? undefined)
        } else {
            await unfollowUser(targetUserId, currentUserId ?? undefined)
        }

        setFollowingIds((prev) => {
            const next = new Set(prev)
            if (nextFollowing) {
                next.add(targetUserId)
            } else {
                next.delete(targetUserId)
            }
            return next
        })
    }

    return (
        <div className="p-5 lg:p-7">
            <div className="max-w-5xl">
                {/* Encabezado */}
                <header className="mb-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1">
                        TU COMUNIDAD, MÁS CERCA
                    </p>
                    <h1 className="text-2xl font-bold text-[#102F60]">Descubrir personas</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Conecta con compañeros de CERTUS que comparten tus intereses tecnológicos.
                    </p>
                </header>

                {/* Tarjeta de intereses / filtro por tech_stack */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-[#102F60]">
                            {myTechStack.length > 0
                                ? 'Sugerencias según tus intereses'
                                : 'Explora por tecnologías de la comunidad'}
                        </h2>

                        {selectedTech && (
                            <button
                                type="button"
                                onClick={() => setSelectedTech(null)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                            >
                                <X size={13} />
                                Quitar filtro ({selectedTech})
                            </button>
                        )}
                    </div>

                    {filterTechs.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                            {filterTechs.map((tech) => {
                                const isActive =
                                    selectedTech?.toLowerCase() === tech.toLowerCase()

                                return (
                                    <button
                                        key={tech}
                                        type="button"
                                        onClick={() =>
                                            setSelectedTech(isActive ? null : tech)
                                        }
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                            isActive
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                        }`}
                                    >
                                        {tech}
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    <p className="text-xs text-slate-500 mt-3">
                        {myTechStack.length > 0
                            ? 'Priorizamos tecnologías en común, no el ciclo: aprende y comparte con toda la comunidad. Haz clic en una tecnología para filtrar.'
                            : 'Agrega tecnologías en tu perfil para recibir sugerencias personalizadas. Mientras tanto, haz clic en cualquier tecnología para filtrar.'}
                    </p>
                </section>

                {/* Contenido */}
                {loading ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                        <p className="text-sm text-slate-500">Buscando personas en la comunidad...</p>
                    </div>
                ) : errorMessage ? (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">
                        {errorMessage}
                    </div>
                ) : filteredSuggestions.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <Users size={22} />
                        </div>
                        <h3 className="text-sm font-semibold text-slate-800">
                            {selectedTech
                                ? `No hay personas sugeridas con ${selectedTech}`
                                : 'Ya sigues a toda la comunidad disponible'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5">
                            {selectedTech
                                ? 'Prueba quitando el filtro o seleccionando otra tecnología.'
                                : 'Cuando se unan nuevos compañeros a Tech-Connect aparecerán aquí.'}
                        </p>
                        {selectedTech && (
                            <button
                                type="button"
                                onClick={() => setSelectedTech(null)}
                                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                            >
                                Ver todas las sugerencias
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {filteredSuggestions.map((person) => {
                            const fullName = `${person.first_name} ${person.last_name}`.trim()
                            const initials = `${person.first_name.charAt(0)}${person.last_name.charAt(0)}`.toUpperCase()
                            const visibleTechs = person.tech_stack.slice(0, 5)
                            const remainingCount = person.tech_stack.length - visibleTechs.length
                            const commonSet = new Set(
                                person.commonTechs.map((tech) => tech.toLowerCase())
                            )

                            return (
                                <article
                                    key={person.id}
                                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition"
                                >
                                    <div>
                                        {/* Cabecera: avatar + nombre + ciclo */}
                                        <div className="flex items-center gap-3.5">
                                            <Link to={`/profile/${person.id}`} className="shrink-0">
                                                {person.avatar_url ? (
                                                    <img
                                                        src={person.avatar_url}
                                                        alt={fullName}
                                                        className="w-12 h-12 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-bold">
                                                        {initials}
                                                    </div>
                                                )}
                                            </Link>

                                            <div className="min-w-0">
                                                <Link
                                                    to={`/profile/${person.id}`}
                                                    className="block truncate text-sm font-bold text-[#102F60] hover:text-blue-600 transition-colors"
                                                >
                                                    {fullName}
                                                </Link>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {person.academic_cycle
                                                        ? `${person.academic_cycle} · CERTUS`
                                                        : 'Estudiante de TI · CERTUS'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Biografía */}
                                        {person.biography && (
                                            <p className="text-xs leading-relaxed text-slate-600 mt-4 line-clamp-2">
                                                {person.biography}
                                            </p>
                                        )}

                                        {/* Stack tecnológico */}
                                        {visibleTechs.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 mt-4">
                                                {visibleTechs.map((tech) => {
                                                    const isCommon = commonSet.has(tech.toLowerCase())

                                                    return (
                                                        <span
                                                            key={tech}
                                                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                                                isCommon
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : 'bg-blue-50 text-blue-600'
                                                            }`}
                                                        >
                                                            {tech}
                                                        </span>
                                                    )
                                                })}

                                                {remainingCount > 0 && (
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                                        +{remainingCount}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Pie de tarjeta */}
                                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                                        <span className="text-xs font-medium text-blue-600">
                                            {getCommonTechLabel(person.commonTechs)}
                                        </span>

                                        <FollowButton
                                            targetUserId={person.id}
                                            currentUserId={currentUserId}
                                            isFollowing={followingIds.has(person.id)}
                                            onToggle={handleToggleFollow}
                                        />
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default DiscoverPage
