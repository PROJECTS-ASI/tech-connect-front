import { Bell, CheckCheck } from 'lucide-react'
import useNotifications from '../hooks/useNotifications'
import NotificationItem from '../components/NotificationItem'

function NotificationsPage() {
    const {
        notifications,
        actors,
        loading,
        error,
        unreadCount,
        handleMarkAsRead,
        handleMarkAllAsRead,
    } = useNotifications()

    if (loading) {
        return (
            <div className="p-6 max-w-3xl mx-auto">
                <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
                    <p className="text-sm text-slate-500">Cargando notificaciones...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6">
            <div className="max-w-3xl mx-auto">
                <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-[#102F60]">
                            Notificaciones
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {unreadCount === 0
                                ? 'Estás al día con tus notificaciones.'
                                : unreadCount === 1
                                    ? 'Tienes 1 notificación sin leer.'
                                    : `Tienes ${unreadCount} notificaciones sin leer.`}
                        </p>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={handleMarkAllAsRead}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                            <CheckCheck size={15} />
                            Marcar todas como leídas
                        </button>
                    )}
                </header>

                {error && (
                    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {notifications.length === 0 ? (
                    <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <Bell size={22} />
                        </div>
                        <h2 className="text-base font-semibold text-slate-700">
                            No tienes notificaciones
                        </h2>
                        <p className="text-xs text-slate-500 mt-1.5">
                            Aquí aparecerán las interacciones con tus publicaciones y perfil.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notification) => (
                            <NotificationItem
                                key={notification.id}
                                notification={notification}
                                actor={actors[notification.actor_id] ?? null}
                                onMarkAsRead={handleMarkAsRead}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default NotificationsPage
