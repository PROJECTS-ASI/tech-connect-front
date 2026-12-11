import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';

import { AuthProvider } from '../features/auth/context/AuthContext';
import { ProtectedRoute, PublicRoute } from './RouteGuards';

import RegisterPage from '../features/auth/pages/RegisterPage';
import LoginPage from '../features/auth/pages/LoginPage';

import MainLayout from '../components/layout/MainLayout';
import FeedPage from '../features/posts/pages/FeedPage';
import SearchPage from '../features/search/pages/SearchPage';
import PostDetailPage from '../features/posts/pages/PostDetailPage';

import EventsPage from '../features/events/pages/EventsPage';
import EventDetailPage from '../features/events/pages/EventDetailPage';
import NotificationsPage from '../features/notifications/pages/NotificationsPage';
import DiscoverPage from '../features/discover/pages/DiscoverPage';
import ProfilePage from '../features/profile/pages/ProfilePage';

function NotFoundPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-6">
            <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <p className="text-sm font-bold tracking-widest text-blue-600">ERROR 404</p>
                <h1 className="mt-2 text-2xl font-bold text-[#102F60]">Página no encontrada</h1>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    La dirección que buscas no existe o fue movida.
                </p>
                <Link
                    to="/feed"
                    className="mt-5 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                    Volver al inicio
                </Link>
            </div>
        </div>
    );
}

function AppRouter() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Rutas públicas (si ya hay sesión, redirigen a /feed) */}
                    <Route element={<PublicRoute />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                    </Route>

                    {/* Rutas privadas con layout global (sin sesión, redirigen a /login) */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<MainLayout />}>
                            <Route path="/" element={<Navigate to="/feed" replace />} />

                            {/* Feed */}
                            <Route path="/feed" element={<FeedPage />} />

                            {/* Búsqueda */}
                            <Route path="/search" element={<SearchPage />} />

                            {/* Detalle de publicaciones */}
                            <Route path="/posts/:postId" element={<PostDetailPage />} />

                            {/* Eventos y hackathons */}
                            <Route path="/events" element={<EventsPage />} />
                            <Route path="/events/:id" element={<EventDetailPage />} />

                            {/* Descubrir personas */}
                            <Route path="/discover" element={<DiscoverPage />} />

                            {/* Notificaciones */}
                            <Route path="/notifications" element={<NotificationsPage />} />

                            {/* Perfil propio y de otros usuarios */}
                            <Route path="/profile" element={<ProfilePage />} />
                            <Route path="/profile/:id" element={<ProfilePage />} />
                        </Route>
                    </Route>

                    {/* Ruta no encontrada */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default AppRouter;
