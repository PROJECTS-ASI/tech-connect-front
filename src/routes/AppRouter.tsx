import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import RegisterPage from '../features/auth/pages/RegisterPage';
import LoginPage from '../features/auth/pages/LoginPage';

import MainLayout from '../components/layout/MainLayout';
import FeedPage from '../features/posts/pages/FeedPage';
import SearchPage from '../features/search/pages/SearchPage';
import PostDetailPage from '../features/posts/pages/PostDetailPage';

import EventsPage from '../features/events/pages/EventsPage';
import EventDetailPage from '../features/events/pages/EventDetailPage';

import ProfilePage from '../features/profile/pages/ProfilePage';

function PagePlaceholder({ title }: { title: string }) {
    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
        </div>
    );
}

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Rutas públicas */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Rutas internas con layout global */}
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

                    {/* Otras secciones */}
                    <Route
                        path="/discover"
                        element={<PagePlaceholder title="Descubrir personas" />}
                    />

                    <Route
                        path="/notifications"
                        element={<PagePlaceholder title="Notificaciones" />}
                    />

                    {/* Perfil propio y de otros usuarios */}
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/profile/:id" element={<ProfilePage />} />
                </Route>

                {/* Ruta no encontrada */}
                <Route
                    path="*"
                    element={<PagePlaceholder title="Página no encontrada" />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRouter;