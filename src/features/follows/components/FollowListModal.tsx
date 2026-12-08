import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getFollowers, getFollowing } from '../services/followService'

interface Props {
    userId: string
    mode: 'followers' | 'following'
    onClose: () => void
}

interface Person {
    id: string
    first_name: string
    last_name: string
    avatar_url: string | null
}

function FollowListModal({ userId, mode, onClose }: Props) {
    const [people, setPeople] = useState<Person[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function load() {
            try {
                const data: any[] = mode === 'followers' ? await getFollowers(userId) : await getFollowing(userId)
                const list = data
                    .map((row) => (Array.isArray(row.users) ? row.users[0] : row.users))
                    .filter(Boolean) as Person[]
                setPeople(list)
            } catch (err) {
                console.error('Error al cargar la lista:', err)
                setError('No se pudo cargar la lista.')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [userId, mode])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-800">
                        {mode === 'followers' ? 'Seguidores' : 'Siguiendo'}
                    </h2>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
                        <X size={18} />
                    </button>
                </div>

                {loading && <p className="text-sm text-slate-500">Cargando...</p>}
                {error && <p className="text-sm text-red-600">{error}</p>}
                {!loading && !error && people.length === 0 && (
                    <p className="text-sm text-slate-500">Todavía no hay nadie aquí.</p>
                )}

                <ul className="max-h-72 space-y-3 overflow-y-auto">
                    {people.map((p) => (
                        <li key={p.id} className="flex items-center gap-3">
                            {p.avatar_url ? (
                                <img src={p.avatar_url} alt="Avatar" className="h-9 w-9 rounded-full object-cover" />
                            ) : (
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
                                    {p.first_name?.charAt(0) ?? 'U'}
                                </div>
                            )}
                            <Link to={`/profile/${p.id}`} onClick={onClose} className="flex-1 text-sm text-slate-700 hover:text-blue-600">
                                {p.first_name} {p.last_name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}

export default FollowListModal