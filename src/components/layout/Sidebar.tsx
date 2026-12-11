import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Home, Trophy, Users, BookOpen, Hash, ArrowRight } from 'lucide-react'
import { getSessionUserId, supabase } from '../../lib/supabase'
import { PROFILE_UPDATED_EVENT } from '../../features/profile/services/profileService'
import InfoModal, { type InfoModalType } from '../common/InfoModal'

const navigationItems = [
    {
        label: 'Inicio',
        path: '/feed',
        icon: Home
    },
    {
        label: 'Concursos',
        path: '/events',
        icon: Trophy,
        showEventsCount: true
    },
    {
        label: 'Descubrir personas',
        path: '/discover',
        icon: Users
    },
    {
        label: 'Mi perfil',
        path: '/profile/me',
        icon: BookOpen
    }
];

function Sidebar() {
    const [techStack, setTechStack] = useState<string[]>([]);
    const [eventsCount, setEventsCount] = useState<number | null>(null);
    const [infoModal, setInfoModal] = useState<InfoModalType | null>(null);

    useEffect(() => {
        async function loadSidebarData() {
            const userId = await getSessionUserId();

            const [userResult, eventsCountResult] = await Promise.all([
                userId
                    ? supabase
                        .from('users')
                        .select('tech_stack')
                        .eq('id', userId)
                        .maybeSingle()
                    : Promise.resolve({ data: null, error: null }),
                supabase
                    .from('posts')
                    .select('id', { count: 'exact', head: true })
                    .in('type', ['EVENT', 'HACKATHON']),
            ]);

            if (userResult.error) {
                console.error('Error al cargar el stack del usuario:', userResult.error);
            } else {
                setTechStack(Array.isArray(userResult.data?.tech_stack) ? userResult.data.tech_stack : []);
            }

            if (eventsCountResult.error) {
                console.error('Error al contar concursos:', eventsCountResult.error);
            } else {
                setEventsCount(eventsCountResult.count ?? 0);
            }
        }

        loadSidebarData();

        const handleProfileUpdated = async () => {
            const userId = await getSessionUserId();
            if (!userId) return;

            const { data, error } = await supabase
                .from('users')
                .select('tech_stack')
                .eq('id', userId)
                .maybeSingle();

            if (!error) {
                setTechStack(Array.isArray(data?.tech_stack) ? data.tech_stack : []);
            }
        };

        window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
        return () => {
            window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
        };
    }, []);

    const visibleTechStack = techStack.slice(0, 6);

    return (
        <>
            <aside className="hidden lg:flex sticky top-[68px] h-[calc(100vh-68px)] self-start flex-col w-[250px] shrink-0 px-4 py-6 bg-slate-100">
                
                {/* Navegación principal */}
                <nav className="flex flex-col gap-1">
                    {navigationItems.map((item) => {
                        const Icon = item.icon

                        return (
                            <NavLink key={item.path} to={item.path} className={({ isActive }) =>
                                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors 
                                ${ isActive ? 'bg-[#102F60] text-white' : 'text-slate-700 hover:bg-slate-200' }`
                            }>
                            
                                <Icon size={18} />
                                <span className="flex-1"> {item.label} </span>

                                {item.showEventsCount && eventsCount !== null && eventsCount > 0 && (
                                    <span className="text-[10px]"> {eventsCount} </span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Stack tecnológico del usuario */}
                <div className="mt-6 pt-5 border-t border-slate-200">
                    <h3 className="text-[10px] font-bold tracking-[0.15em] text-slate-500 mb-3 px-2">TUS TECNOLOGÍAS</h3>

                    {visibleTechStack.length > 0 ? (
                        <div className="flex flex-col gap-2.5">
                            {visibleTechStack.map((tech) => (
                                <Link
                                    key={tech}
                                    to={`/search?q=${encodeURIComponent(tech)}`}
                                    className="flex items-center gap-2 px-2 text-left text-xs text-slate-700 hover:text-blue-600 transition"
                                >
                                    <Hash size={13} className="text-blue-500 shrink-0" />
                                    <span className="truncate">{tech}</span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="px-2 text-[11px] leading-relaxed text-slate-500">
                            Aún no agregas tecnologías a tu perfil.
                        </p>
                    )}

                    <NavLink
                        to="/discover"
                        className="inline-flex items-center gap-1 px-2 mt-4 text-[10px] font-semibold text-blue-600 hover:text-blue-700"
                    >
                        Explorar comunidad
                        <ArrowRight size={12} />
                    </NavLink>
                </div>

                {/* Tarjeta de concursos */}
                <div className="mt-6 rounded-xl bg-[#102F60] p-3 text-white">
                    <Trophy size={19} className="text-blue-400 mb-2" />

                    <h3 className="text-xs font-semibold leading-relaxed">Tu próximo reto empieza aquí.</h3>
                    <p className="text-[10px] text-blue-100 leading-relaxed mt-2">Forma un equipo y pon en práctica lo que aprendes.</p>

                    <NavLink to="/events" className="inline-flex items-center gap-1 mt-3 text-[10px] text-blue-300 hover:text-white transition">
                        Explorar concursos
                        <ArrowRight size={11} />
                    </NavLink>
                </div>

                {/* Enlaces inferiores */}
                <div className="mt-auto pt-6 px-2 flex flex-col gap-2 text-[9px] text-slate-500">
                    <button
                        type="button"
                        onClick={() => setInfoModal('help')}
                        className="text-left hover:text-blue-600 transition"
                    >
                        Ayuda · Normas de la comunidad
                    </button>
                    <button
                        type="button"
                        onClick={() => setInfoModal('privacy')}
                        className="text-left hover:text-blue-600 transition"
                    >
                        Privacidad · Términos de uso
                    </button>
                    <p className="mt-1">CERTUS Tech-Connect © 2026</p>
                </div>
            </aside>

            {infoModal && (
                <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
            )}
        </>
    );
};

export default Sidebar;
