import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/context/AuthContext'

function FullScreenAuthLoader() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                <p className="text-xs font-medium text-slate-500">Verificando sesión...</p>
            </div>
        </div>
    )
}

// Solo usuarios autenticados; sin sesión redirige a /login
export function ProtectedRoute() {
    const { user, loading } = useAuth()

    if (loading) return <FullScreenAuthLoader />
    if (!user) return <Navigate to="/login" replace />

    return <Outlet />
}

// Solo visitantes sin sesión; si ya inició sesión redirige a /feed
export function PublicRoute() {
    const { user, loading } = useAuth()

    if (loading) return <FullScreenAuthLoader />
    if (user) return <Navigate to="/feed" replace />

    return <Outlet />
}
