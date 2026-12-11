import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Code2, Search, CircleHelp, Bell, ChevronDown, LogOut, UserRound } from 'lucide-react'

import { supabase } from '../../lib/supabase'
import { logoutUser } from '../../features/auth/services/authService'

interface UserProfile {
    id: string
    first_name: string
    last_name: string
    academic_cycle: string | null
    avatar_url: string | null
};

function Navbar() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);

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

    useEffect(() => {
        async function loadProfile() {
            const { data: { user }, error: authError } = await supabase.auth.getUser();

            if (authError || !user) return;

            const { data, error } = await supabase
                .from('users')
                .select('id, first_name, last_name, academic_cycle, avatar_url')
                .eq('id', user.id)
                .maybeSingle();

            if (error) {
                console.error('Error al obtener el perfil:', error);
                return;
            };
            setProfile(data)
        };

        loadProfile();
    }, []);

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
                <button type="button" aria-label="Ayuda" className="text-slate-500 hover:text-blue-600 transition" >
                    <CircleHelp size={19} />
                </button>

                <Link to="/notifications" aria-label="Notificaciones" className="relative text-slate-500 hover:text-blue-600 transition" >
                    <Bell size={19} />
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-600 border border-white" />
                </Link>

                <div className="h-7 border-l border-slate-200" />

                {/* Usuario */}
                <div className="relative">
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
                                    navigate(profile?.id ? `/profile/${profile.id}` : '/profile');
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
        </header>
    );
};

export default Navbar;