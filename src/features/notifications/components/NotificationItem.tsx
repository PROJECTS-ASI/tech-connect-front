import { Link, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import type { Notification } from '../../../types/Notification'
import type { NotificationActor } from '../hooks/useNotifications'

interface NotificationItemProps {
    notification: Notification
    actor: NotificationActor | null
    onMarkAsRead: (id: string) => Promise<void> | void
}

function getMessage(type: Notification['type']) {
    switch (type) {
        case 'LIKE':
            return 'le dio me gusta a tu publicación'
        case 'COMMENT':
            return 'comentó tu publicación'
        case 'REPLY':
            return 'respondió a tu comentario'
        case 'FOLLOW':
            return 'comenzó a seguirte'
        default:
            return 'interactuó contigo'
    }
}

function getTargetRoute(notification: Notification): string | null {
    if (notification.type === 'FOLLOW') {
        return `/profile/${notification.actor_id}`
    }

    if (notification.post_id) {
        return `/posts/${notification.post_id}`
    }

    return null
}

function NotificationItem({
    notification,
    actor,
    onMarkAsRead,
}: NotificationItemProps) {
    const navigate = useNavigate()

    const actorName = actor
        ? `${actor.first_name} ${actor.last_name}`.trim()
        : 'Usuario'

    const initials = actor
        ? `${actor.first_name.charAt(0)}${actor.last_name.charAt(0)}`.toUpperCase()
        : 'U'

    const formattedDate = new Date(notification.created_at).toLocaleString('es-PE', {
        timeZone: 'America/Lima',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })

    const targetRoute = getTargetRoute(notification)

    const handleOpenNotification = async () => {
        if (!notification.is_read) {
            await onMarkAsRead(notification.id)
        }

        if (targetRoute) {
            navigate(targetRoute)
        }
    }

    return (
        <article
            onClick={targetRoute ? handleOpenNotification : undefined}
            className={`flex items-center gap-4 p-4 rounded-xl border transition ${
                notification.is_read
                    ? 'bg-white border-slate-200 hover:bg-slate-50'
                    : 'bg-blue-50 border-blue-200 hover:bg-blue-100/60'
            } ${targetRoute ? 'cursor-pointer' : ''}`}
        >
            {/* Avatar del actor */}
            <Link
                to={`/profile/${notification.actor_id}`}
                onClick={(e) => e.stopPropagation()}
                className="shrink-0"
            >
                {actor?.avatar_url ? (
                    <img
                        src={actor.avatar_url}
                        alt={actorName}
                        className="w-11 h-11 rounded-full object-cover"
                    />
                ) : (
                    <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                        {initials}
                    </div>
                )}
            </Link>

            {/* Información */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800">
                    <Link
                        to={`/profile/${notification.actor_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-semibold hover:text-blue-600 transition-colors"
                    >
                        {actorName}
                    </Link>{' '}
                    {getMessage(notification.type)}
                </p>

                <div className="mt-1 flex items-center gap-2">
                    <p className="text-xs text-slate-500">{formattedDate}</p>

                    {!notification.is_read && (
                        <span className="inline-flex items-center rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            Nueva
                        </span>
                    )}
                </div>
            </div>

            {/* Acción marcar como leída */}
            {!notification.is_read && (
                <div
                    className="flex items-center shrink-0"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        onClick={() => onMarkAsRead(notification.id)}
                        title="Marcar como leída"
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100/70 transition-colors"
                    >
                        <Check size={14} />
                        Leer
                    </button>
                </div>
            )}
        </article>
    )
}

export default NotificationItem
