import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getUsersWhoReacted } from '../services/reactionService'

interface Props {
    postId: string
    onClose: () => void
}

interface ReactionUser {
    id: string
    user_id: string
    is_like: boolean
    users: { first_name: string; last_name: string; avatar_url: string | null } | { first_name: string; last_name: string; avatar_url: string | null }[] | null
}

function ReactionUsersModal({ postId, onClose }: Props) {
    const [reactions, setReactions] = useState<ReactionUser[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function load() {
            try {
                const data = await getUsersWhoReacted(postId)
                setReactions(data as unknown as ReactionUser[])
            } catch (err) {
                console.error('Error al cargar reacciones:', err)
                setError('No se pudo cargar la lista.')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [postId])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-slate-800">Reacciones</h2>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
                        <X size={18} />
                    </button>
                </div>

                {loading && <p className="text-sm text-slate-500">Cargando...</p>}
                {error && <p className="text-sm text-red-600">{error}</p>}
                {!loading && !error && reactions.length === 0 && (
                    <p className="text-sm text-slate-500">Todavía no hay reacciones.</p>
                )}

                <ul className="max-h-72 space-y-3 overflow-y-auto">
                    {reactions.map((r) => {
                        const u = Array.isArray(r.users) ? r.users[0] : r.users
                        return (
                            <li key={r.id} className="flex items-center gap-3">
                                <Link to={`/profile/${r.user_id}`} onClick={onClose} className="shrink-0">
                                    {u?.avatar_url ? (
                                        <img src={u.avatar_url} alt="Avatar" className="h-9 w-9 rounded-full object-cover" />
                                    ) : (
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
                                            {u?.first_name?.charAt(0) ?? 'U'}
                                        </div>
                                    )}
                                </Link>
                                <Link
                                    to={`/profile/${r.user_id}`}
                                    onClick={onClose}
                                    className="flex-1 text-sm text-slate-700 hover:text-blue-600"
                                >
                                    {u?.first_name} {u?.last_name}
                                </Link>
                                <span className="text-sm">{r.is_like ? '👍' : '👎'}</span>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </div>
    )
}

export default ReactionUsersModal
