
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Code2, Search, CircleHelp, Bell, ChevronDown, LogOut, UserRound, X } from 'lucide-react'

import { getSessionUserId, supabase } from '../../lib/supabase'
import { logoutUser } from '../../features/auth/services/authService'
import {
    getUnreadNotificationsCount,
    markAsRead,
    NOTIFICATIONS_UPDATED_EVENT,
} from '../../features/notifications/services/notificationService'
import { playNotificationSound } from '../../features/notifications/utils/notificationSound'
import { PROFILE_UPDATED_EVENT } from '../../features/profile/services/profileService'
import InfoModal from '../common/InfoModal'
import type { Notification } from '../../types/Notification'

interface UserProfile {
    first_name: string
    last_name: string
    academic_cycle: string | null
    avatar_url: string | null
};

interface NotificationToast {
    id: string
    actorName: string
    message: string
    targetRoute: string
}

function getNotificationToastMessage(type: Notification['type']): string {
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

function getNotificationTargetRoute(notification: Notification): string {
    if (notification.type === 'FOLLOW') {
        return `/profile/${notification.actor_id}`
    }
    if (notification.post_id) {
        return `/posts/${notification.post_id}`
    }
    return '/notifications'
}

function Navbar() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [toast, setToast] = useState<NotificationToast | null>(null);
    const toastTimeoutRef = useRef<number | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const lastPathRef = useRef<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);
    const userMenuRef = useRef<HTMLDivElement | null>(null);

    function handleSearch() {
        const query = searchTerm.trim();
        if (!query) return;

        navigate(`/search?q=${encodeURIComponent(query)}`);
    };

    async function handleSignOut() {
        try {
            await logoutUser();

            setShowUserMenu(false);
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    const refreshUnreadCount = useCallback(async (userId?: string | null) => {
        const targetId = userId ?? currentUserId;
        if (!targetId) return;

        try {
            const count = await getUnreadNotificationsCount(targetId);
            setUnreadCount(count);
        } catch (error) {
            console.error('Error al consultar notificaciones sin leer:', error);
        }
    }, [currentUserId]);

    useEffect(() => {
        async function loadProfile() {
            const userId = await getSessionUserId();

            if (!userId) return;
            setCurrentUserId(userId);
            lastPathRef.current = location.pathname;

            const [profileResult, count] = await Promise.all([
                supabase.from('users').select('first_name, last_name, academic_cycle, avatar_url').eq('id', userId).maybeSingle(),
                getUnreadNotificationsCount(userId).catch(() => 0),
            ]);

            if (profileResult.error) {
                console.error('Error al obtener el perfil:', profileResult.error);
            } else {
                setProfile(profileResult.data);
            }

            setUnreadCount(count);
        };

        loadProfile();
    }, []);

    useEffect(() => {
        if (!currentUserId) return;
        if (lastPathRef.current === location.pathname) return;

        lastPathRef.current = location.pathname;
        refreshUnreadCount();
    }, [location.pathname, currentUserId, refreshUnreadCount]);

    useEffect(() => {
        const handleUpdated = () => {
            refreshUnreadCount();
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                refreshUnreadCount();
            }
        };

        window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdated);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleUpdated);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [refreshUnreadCount]);

    // Suscripción Realtime a notificaciones nuevas y actualizaciones
    useEffect(() => {
        if (!currentUserId) return;

        const channel = supabase
            .channel(`notifications-navbar-${currentUserId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `recipient_id=eq.${currentUserId}`,
                },
                async (payload) => {
                    const incoming = payload.new as Notification;

                    if (!incoming.is_read) {
                        setUnreadCount((prev) => prev + 1);
                    }

                    // Consultar el nombre del actor para la alerta flotante
                    const { data: actor } = await supabase
                        .from('users')
                        .select('first_name, last_name')
                        .eq('id', incoming.actor_id)
                        .maybeSingle();

                    const actorName = actor
                        ? `${actor.first_name} ${actor.last_name}`.trim()
                        : 'Alguien';

                    setToast({
                        id: incoming.id,
                        actorName,
                        message: getNotificationToastMessage(incoming.type),
                        targetRoute: getNotificationTargetRoute(incoming),
                    });
                    playNotificationSound();

                    if (toastTimeoutRef.current) {
                        window.clearTimeout(toastTimeoutRef.current);
                    }
                    toastTimeoutRef.current = window.setTimeout(() => {
                        setToast(null);
                    }, 5500);
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'notifications',
                    filter: `recipient_id=eq.${currentUserId}`,
                },
                () => {
                    refreshUnreadCount(currentUserId);
                }
            )
            .subscribe();

        return () => {
            if (toastTimeoutRef.current) {
                window.clearTimeout(toastTimeoutRef.current);
            }
            supabase.removeChannel(channel);
        };
    }, [currentUserId, refreshUnreadCount]);

    async function handleOpenToast() {
        if (!toast) return;
        const currentToast = toast;
        setToast(null);

        try {
            await markAsRead(currentToast.id);
        } catch (error) {
            console.error('Error al marcar notificación como leída:', error);
        }

        navigate(currentToast.targetRoute);
    }

    const refreshProfile = useCallback(async (userId?: string | null) => {
        const targetId = userId ?? currentUserId;
        if (!targetId) return;

        const { data, error } = await supabase
            .from('users')
            .select('first_name, last_name, academic_cycle, avatar_url')
            .eq('id', targetId)
            .maybeSingle();

        if (error) {
            console.error('Error al obtener el perfil:', error);
            return;
        }

        setProfile(data);
    }, [currentUserId]);

    useEffect(() => {
        const handleProfileUpdated = () => {
            refreshProfile();
        };

        window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
        return () => {
            window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
        };
    }, [refreshProfile]);

    useEffect(() => {
        if (!showUserMenu) return;

        function handleClickOutside(event: MouseEvent) {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setShowUserMenu(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setShowUserMenu(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [showUserMenu]);

    const fullName = profile ? `${profile.first_name} ${profile.last_name}` : 'Usuario';
    const initials = profile ? `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase() : 'U';

    return (
        <header className="sticky top-0 z-40 h-[68px] w-full bg-white border-b border-slate-200 flex items-center px-6 gap-6">

            {/* Logo */}
            <Link to="/feed" className="flex items-center gap-2 shrink-0">
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                    <Code2 size={22} />
                </div>

                <div className="leading-tight">
                    <h1 className="text-base font-bold text-[#102F60] tracking-wide">CERTUS</h1>
                    <span className="text-[10px] text-slate-500 tracking-wide">Tech-Connect</span>
                </div>
            </Link>

            {/* Buscador */}
            <form onSubmit={(event) => { event.preventDefault(); handleSearch(); }} className="flex-1 max-w-[340px] relative ml-8">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>

                <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Buscar usuarios o publicaciones"
                    className="w-full h-9 rounded-lg bg-slate-100 pl-10 pr-10 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition"
                />

                <button
                    type="submit"
                    aria-label="Buscar"
                    disabled={!searchTerm.trim()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    <Search size={16} />
                </button>
            </form>

            {/* Acciones y usuario */}
            <div className="ml-auto flex items-center gap-5">
                <button
                    type="button"
                    aria-label="Ayuda"
                    title="Ayuda y normas de la comunidad"
                    onClick={() => setShowHelpModal(true)}
                    className="text-slate-500 hover:text-blue-600 transition"
                >
                    <CircleHelp size={19} />
                </button>

                <Link to="/notifications" aria-label="Notificaciones" className="relative text-slate-500 hover:text-blue-600 transition" >
                    <Bell size={19} />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center border border-white">
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                    )}
                </Link>

                <div className="h-7 border-l border-slate-200" />

                {/* Usuario */}
                <div className="relative" ref={userMenuRef}>
                    <button
                        type="button"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        aria-expanded={showUserMenu}
                        className="flex items-center gap-3"
                    >
                        {profile?.avatar_url ? (
                            <img
                                src={profile.avatar_url}
                                alt="Foto de perfil"
                                className="w-9 h-9 rounded-full object-cover"
                            />
                        ) : (
                            <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-semibold">
                                {initials}
                            </div>
                        )}

                        <div className="hidden sm:block text-left leading-tight">
                            <p className="text-xs font-semibold text-slate-800">{fullName}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                                {profile?.academic_cycle || 'Estudiante de TI'}
                            </p>
                        </div>

                        <ChevronDown
                            size={16}
                            className={`text-slate-500 transition-transform ${showUserMenu ? 'rotate-180' : ''}`}
                        />
                    </button>

                    {showUserMenu && (
                        <div className="absolute right-0 top-full mt-3 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                            {/* Mi perfil */}
                            <button
                                type="button"
                                onClick={() => {
                                    setShowUserMenu(false);
                                    navigate('/profile/me');
                                }}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            >
                                <UserRound size={18} />
                                <span>Mi perfil</span>
                            </button>

                            <div className="border-t border-slate-100 my-1" />

                            {/* Cerrar sesión */}
                            <button
                                type="button"
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                                <LogOut size={18} />
                                <span>Cerrar sesión</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {toast && (
                <div
                    role="status"
                    onClick={handleOpenToast}
                    className="fixed bottom-5 right-5 z-50 flex max-w-sm cursor-pointer items-start gap-3 rounded-xl border border-blue-200 bg-white p-4 shadow-xl transition hover:border-blue-300"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <Bell size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-blue-600">Nueva notificación</p>
                        <p className="mt-0.5 text-xs text-slate-700">
                            <strong className="font-semibold text-slate-900">{toast.actorName}</strong>{' '}
                            {toast.message}
                        </p>
                    </div>

                    <button
                        type="button"
                        aria-label="Cerrar notificación"
                        onClick={(e) => {
                            e.stopPropagation();
                            setToast(null);
                        }}
                        className="text-slate-400 hover:text-slate-600 transition"
                    >
                        <X size={15} />
                    </button>
                </div>
            )}
            {showHelpModal && (
                <InfoModal type="help" onClose={() => setShowHelpModal(false)} />
            )}
        </header>
    );
};

export default Navbar;