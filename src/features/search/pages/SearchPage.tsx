
import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Users, FileText, MessageCircle } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import { searchUsers, searchPosts, type UserSearchResult, type PostSearchResult } from '../services/searchService'
import ReactionButtons from '../../reactions/components/ReactionButtons'
import FollowButton from '../../follows/components/FollowButton'
import { followUser, getMyFollowingIds, unfollowUser } from '../../follows/services/followService'
import { EMPTY_REACTION_SUMMARY, getReactionsSummaryByPostIds, type ReactionSummary } from '../../reactions/services/reactionService'
import { Search, Users, FileText, ThumbsUp, ThumbsDown, MessageCircle } from 'lucide-react'
import { searchUsers, searchPosts, type UserSearchResult, type PostSearchResult } from '../services/searchService'

function SearchPage() {
    const [searchParams] = useSearchParams();
    const searchTerm = searchParams.get('q')?.trim() ?? '';

    const [users, setUsers] = useState<UserSearchResult[]>([]);
    const [posts, setPosts] = useState<PostSearchResult[]>([]);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
    const [reactionsByPost, setReactionsByPost] = useState<Record<string, ReactionSummary>>({});
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        async function loadResults() {
            if (!searchTerm) {
                setUsers([]);
                setPosts([]);
                setReactionsByPost({});
                return;
            };

            try {
                setLoading(true);
                setErrorMessage('');

                const [{ data: { user } }, userResults, postResults] = await Promise.all([
                    supabase.auth.getUser(),
                    searchUsers(searchTerm),
                    searchPosts(searchTerm),
                ]);

                const userId = user?.id ?? null;
                setCurrentUserId(userId);

                const [myFollowingIds, reactionsMap] = await Promise.all([
                    userId ? getMyFollowingIds(userId) : Promise.resolve(new Set<string>()),
                    getReactionsSummaryByPostIds(
                        postResults.map((post) => post.id),
                        userId
                    ),
                ]);

                setFollowingIds(myFollowingIds);
                setReactionsByPost(reactionsMap);
                setUsers(userResults);
                setPosts(postResults);
            } catch (error) {
                console.error('Error al realizar la búsqueda:', error);
                setErrorMessage('No se pudieron cargar los resultados de búsqueda.');
            } finally {
                setLoading(false);
            }
        };

        loadResults();
    }, [searchTerm]);

    async function handleToggleFollow(targetUserId: string, nextFollowing: boolean) {
        if (nextFollowing) {
            await followUser(targetUserId, currentUserId ?? undefined);
        } else {
            await unfollowUser(targetUserId, currentUserId ?? undefined);
        }

        setFollowingIds((prev) => {
            const next = new Set(prev);
            if (nextFollowing) {
                next.add(targetUserId);
            } else {
                next.delete(targetUserId);
            }
            return next;
        });
    };

    function formatDate(date: string) {
        return new Date(date).toLocaleString('es-PE', { timeZone: 'America/Lima', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'});
    }

    return (
        <div className="p-6 space-y-6">
            {/* Encabezado */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Resultados de búsqueda</h1>
                <p className="text-sm text-slate-500 mt-1">
                    Resultados para:
                    <span className="font-semibold text-slate-700 ml-1">"{searchTerm}"</span>
                </p>
            </div>

            {!searchTerm ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                    <Search size={32} className="mx-auto text-slate-400 mb-3" />
                    <p className="text-slate-600">Ingresa un término para realizar una búsqueda.</p>
                </div>
            ) : loading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                    <p className="text-sm text-slate-500">Buscando resultados...</p>
                </div>
            ) : errorMessage ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">{errorMessage}</div>
            ) : (
                <div className="space-y-8">
                    {/* Personas */}
                    <section className="space-y-4 max-w-4xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Users size={20} className="text-blue-600" />
                                <h2 className="text-lg font-semibold text-slate-900">Personas</h2>
                                <span className="text-xs text-slate-400">({users.length})</span>
                            </div>
                        </div>

                        {users.length === 0 ? (
                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <p className="text-sm text-slate-500">No se encontraron personas.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {users.map(user => {
                                    const fullName = `${user.first_name} ${user.last_name}`;
                                    const initials = `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();
                                    const visibleTechStack = user.tech_stack?.slice(0, 4) ?? [];
                                    const remainingTechCount = (user.tech_stack?.length ?? 0) - visibleTechStack.length;

                                    return (
                                        <div
                                            key={user.id}
                                            className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-4 hover:shadow-sm transition"
                                        >
                                            <Link
                                                to={`/profile/${user.id}`}
                                                className="shrink-0"
                                            >
                                                {user.avatar_url ? (
                                                    <img src={user.avatar_url} alt={fullName} className="w-12 h-12 rounded-full object-cover"/>
                                                ) : (
                                                    <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-semibold">
                                                        {initials}
                                                    </div>
                                                )}
                                            </Link>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <Link to={`/profile/${user.id}`} className="font-semibold text-slate-800 hover:text-blue-600 transition block truncate">
                                                            {fullName}
                                                        </Link>

                                                        <p className="text-xs text-slate-500 mt-1">
                                                            {user.academic_cycle || 'Estudiante de TI'}
                                                        </p>
                                                    </div>

                                                    <FollowButton
                                                        targetUserId={user.id}
                                                        currentUserId={currentUserId}
                                                        isFollowing={followingIds.has(user.id)}
                                                        onToggle={handleToggleFollow}
                                                    />
                                                </div>

                                                {user.biography && (
                                                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                                                        {user.biography}
                                                    </p>
                                                )}

                                                {visibleTechStack.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-3">
                                                        {visibleTechStack.map(tech => (
                                                            <span key={tech} className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-[10px] font-medium">{tech}</span>
                                                        ))}

                                                        {remainingTechCount > 0 && (
                                                            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-[10px] font-medium">+{remainingTechCount}</span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Publicaciones */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2">
                            <FileText size={20} className="text-blue-600" />
                            <h2 className="text-lg font-semibold text-slate-900">Publicaciones</h2>
                            <span className="text-xs text-slate-400">({posts.length})</span>
                        </div>

                        {posts.length === 0 ? (
                            <div className="bg-white border border-slate-200 rounded-xl p-5">
                                <p className="text-sm text-slate-500">No se encontraron publicaciones.</p>
                            </div>
                        ) : (
                            <div className="space-y-4 max-w-4xl">
                                {posts.map(post => {
                                    const author = Array.isArray(post.users) ? post.users[0] : post.users;
                                    const fullName = author ? `${author.first_name} ${author.last_name}` : 'Usuario';
                                    const initials = author ? `${author.first_name.charAt(0)}${author.last_name.charAt(0)}`.toUpperCase() : 'U'

                                    return (
                                        <article
                                            key={post.id}
                                            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 w-full"
                                        >
                                            {/* Autor */}
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <Link to={`/profile/${post.user_id}`} className="shrink-0">
                                                        {author?.avatar_url ? (
                                                            <img
                                                                src={author.avatar_url}
                                                                alt={fullName}
                                                                className="w-10 h-10 rounded-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-semibold">
                                                                {initials}
                                                            </div>
                                                        )}
                                                    </Link>

                                                    <div className="min-w-0">
                                                        <Link to={`/profile/${post.user_id}`} className="text-sm font-semibold text-slate-800 hover:text-blue-600 transition block truncate">
                                                            {fullName}
                                                        </Link>
                                                        <p className="text-xs text-slate-400 mt-0.5">{formatDate(post.created_at)}</p>
                                                    </div>
                                                </div>

                                                <FollowButton
                                                    targetUserId={post.user_id}
                                                    currentUserId={currentUserId}
                                                    isFollowing={followingIds.has(post.user_id)}
                                                    onToggle={handleToggleFollow}
                                                />
                                            </div>

                                            {/* Contenido */}
                                            {post.content && (
                                                <p className="text-sm text-slate-700 whitespace-pre-wrap line-clamp-4">{post.content}</p>
                                            )}

                                            {post.image_url && (
                                                <img
                                                    src={post.image_url}
                                                    alt="Imagen de la publicación"
                                                    className="w-full max-h-[320px] object-contain rounded-lg bg-slate-50"
                                                />
                                            )}

                                            <div className="border-t border-slate-100 pt-3 mt-3">
                                                <div className="flex items-center gap-5 text-sm text-slate-500">
                                                    <ReactionButtons
                                                        postId={post.id}
                                                        postOwnerId={post.user_id}
                                                        currentUserId={currentUserId}
                                                        initialSummary={reactionsByPost[post.id] ?? EMPTY_REACTION_SUMMARY}
                                                    />
        
                                                    <div className="flex items-center gap-1.5">
                                                        <ThumbsUp size={18} />
                                                        <span>0</span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5">
                                                        <ThumbsDown size={18} />
                                                        <span>0</span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5">
                                                        <MessageCircle size={18} />
                                                        <span>0</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Ver publicación */}
                                            <div className="flex justify-end pt-2 border-t border-slate-100">
                                                <Link to={`/posts/${post.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700 transition">
                                                    Ver publicación →
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
};

export default SearchPage;