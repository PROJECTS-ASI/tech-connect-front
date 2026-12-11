
import { useEffect, useState } from 'react'
import { ImagePlus, Send, MessageCircle, X, Trash2, Pencil, CalendarDays, ArrowRight } from 'lucide-react'
import { getSessionUserId, supabase } from '../../../lib/supabase'
import { createPost, deletePost, updatePost } from '../services/postService'
import { uploadPostImage } from '../services/postImageService'
import { Link } from 'react-router-dom'
import ReactionButtons from '../../reactions/components/ReactionButtons'
import FollowButton from '../../follows/components/FollowButton'
import { followUser, getMyFollowingIds, unfollowUser } from '../../follows/services/followService'
import { EMPTY_REACTION_SUMMARY, getReactionsSummaryByPostIds, type ReactionSummary } from '../../reactions/services/reactionService'
import { getCommentCountsByPostIds } from '../../comments/services/commentService'
import { getEvents } from '../../events/services/eventsService'
import type { EventData } from '../../events/types/EventData'
import { getDiscoverUsers, type DiscoverUser } from '../../discover/services/discoverService'

interface FeedPost {
    id: string
    user_id: string
    content: string
    image_url: string | null
    type: 'POST' | 'EVENT' | 'HACKATHON'
    created_at: string
    users: {
        first_name: string
        last_name: string
        avatar_url: string | null
    }
};

function FeedPage() {
    const [firstName, setFirstName] = useState('Usuario');
    const [currentUserAvatar, setCurrentUserAvatar] = useState<string | null>(null);
    const [posts, setPosts] = useState<FeedPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const [content, setContent] = useState('');
    const [publishing, setPublishing] = useState(false);
    const [publishMessage, setPublishMessage] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
    const [reactionsByPost, setReactionsByPost] = useState<Record<string, ReactionSummary>>({});
    const [commentCountsByPost, setCommentCountsByPost] = useState<Record<string, number>>({});
    const [upcomingEvents, setUpcomingEvents] = useState<EventData[]>([]);
    const [suggestedPeople, setSuggestedPeople] = useState<DiscoverUser[]>([]);

    const [editingPostId, setEditingPostId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState('');
    const [editImageUrl, setEditImageUrl] = useState<string | null>(null);
    const [editSelectedImage, setEditSelectedImage] = useState<File | null>(null);
    const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [actionMessage, setActionMessage] = useState('');
    const [actionMessageType, setActionMessageType] = useState<'success' | 'error' | ''>('');

    useEffect(() => {
        async function loadFeed() {
            try {
                const userId = await getSessionUserId();
                if (!userId) {
                    setErrorMessage('No se pudo identificar al usuario.');
                    return;
                };
                setCurrentUserId(userId);

                // Viaje 1 en paralelo: perfil, posts, seguidos, eventos y sugerencias
                const [profileResponse, postsResponse, myFollowingIds, eventsResult, discoverResult] = await Promise.all([
                    supabase.from('users').select('first_name, avatar_url').eq('id', userId).maybeSingle(),
                    supabase.from('posts').select(`id,user_id,content,image_url,type,created_at,users(first_name,last_name,avatar_url)`).eq('type', 'POST').order('created_at', { ascending: false }),
                    getMyFollowingIds(userId),
                    getEvents().catch(() => [] as EventData[]),
                    getDiscoverUsers(userId).catch(() => null),
                ]);

                if (profileResponse.error) throw profileResponse.error;
                if (postsResponse.error) throw postsResponse.error;

                if (profileResponse.data) {
                    setFirstName(profileResponse.data.first_name);
                    setCurrentUserAvatar(profileResponse.data.avatar_url ?? null);
                };

                const loadedPosts = (postsResponse.data ?? []) as unknown as FeedPost[];
                const postIds = loadedPosts.map((post) => post.id);

                // Viaje 2 en paralelo: reacciones y conteo de comentarios de los posts visibles
                const [reactionsMap, commentCountsMap] = await Promise.all([
                    getReactionsSummaryByPostIds(postIds, userId),
                    getCommentCountsByPostIds(postIds),
                ]);

                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const activeEvents = eventsResult.filter((ev) => {
                    const endDate = new Date(`${ev.registrationEnd.slice(0, 10)}T23:59:59`);
                    return endDate >= today;
                });

                setFollowingIds(myFollowingIds);
                setReactionsByPost(reactionsMap);
                setCommentCountsByPost(commentCountsMap);
                setUpcomingEvents((activeEvents.length > 0 ? activeEvents : eventsResult).slice(0, 3));
                setSuggestedPeople(discoverResult ? discoverResult.suggestions.slice(0, 3) : []);
                setPosts(loadedPosts);
            } catch (error) {
                console.error('Error al cargar el feed:', error)
                setErrorMessage('No se pudieron cargar las publicaciones.')
            } finally {
                setLoading(false)
            }
        };

        loadFeed();
    }, []);

    async function handleCreatePost() {
        setPublishMessage('');

        if (!content.trim() && !selectedImage) {
            setPublishMessage('Escribe algo o selecciona una imagen.');
            return;
        };

        try {
            setPublishing(true);

            let imageUrl: string | null = null;
            if (selectedImage) {
                imageUrl = await uploadPostImage(selectedImage);
            };
            await createPost(content, imageUrl);

            setContent('')
            removeSelectedImage()
            setPublishMessage('¡Publicación creada correctamente!')

            // Actualizamos el feed para mostrar la nueva publicación.
            const { data, error } = await supabase.from('posts').select(`id,user_id,content,image_url,type,created_at,users(first_name,last_name,avatar_url)`).eq('type', 'POST').order('created_at', { ascending: false });
            if (error) throw error;

            const loadedPosts = (data ?? []) as unknown as FeedPost[];
            const postIds = loadedPosts.map((post) => post.id);
            const [reactionsMap, commentCountsMap] = await Promise.all([
                getReactionsSummaryByPostIds(postIds, currentUserId),
                getCommentCountsByPostIds(postIds),
            ]);

            setReactionsByPost(reactionsMap);
            setCommentCountsByPost(commentCountsMap);
            setPosts(loadedPosts);
        } catch (error) {
            console.error('Error al crear publicación:', error);
            setPublishMessage('No se pudo crear la publicación.');
        } finally {
            setPublishing(false);
        }
    };
    
    function handleDeletePost(postId: string) {
        setPostToDelete(postId)
        setShowDeleteModal(true)
    };

    async function confirmDeletePost() {
        if (!postToDelete) return;
        setActionMessage('')
        setActionMessageType('')

        try {
            setDeleting(true);
            await deletePost(postToDelete);

            setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postToDelete));

            setShowDeleteModal(false);
            setPostToDelete(null);

            setActionMessage('Publicación eliminada correctamente.');
            setActionMessageType('success');
        } catch (error) {
            console.error('Error al eliminar publicación:', error);
            setActionMessage('No se pudo eliminar la publicación.')
            setActionMessageType('error')
        } finally {
            setDeleting(false);
        }
    };

    function handleStartEdit(post: FeedPost) {
        setEditingPostId(post.id);
        setEditContent(post.content ?? '');
        setEditImageUrl(post.image_url);
        setEditSelectedImage(null);
        setEditImagePreview(post.image_url);
    };

    function handleEditImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setActionMessage('Solo se permiten imágenes JPG, PNG o WEBP.');
            setActionMessageType('error');
            event.target.value = '';
            return;
        };
        if (file.size > 5 * 1024 * 1024) {
            setActionMessage('La imagen no debe superar los 5 MB.');
            setActionMessageType('error');
            event.target.value = '';
            return;
        };
        if (editImagePreview?.startsWith('blob:')) {
            URL.revokeObjectURL(editImagePreview);
        };

        setActionMessage('');
        setActionMessageType('');

        setEditSelectedImage(file);
        setEditImagePreview(URL.createObjectURL(file));

        // Permite volver a seleccionar el mismo archivo
        event.target.value = '';
    };

    function handleRemoveEditImage() {
        if (editImagePreview?.startsWith('blob:')) {
            URL.revokeObjectURL(editImagePreview);
        };

        setEditSelectedImage(null);
        setEditImageUrl(null);
        setEditImagePreview(null);
    };

    function handleCancelEdit() {
        if (editImagePreview?.startsWith('blob:')) {
            URL.revokeObjectURL(editImagePreview);
        };

        setEditingPostId(null);
        setEditContent('');
        setEditImageUrl(null);
        setEditSelectedImage(null);
        setEditImagePreview(null);
    };

    async function handleUpdatePost() {
        if (!editingPostId) return;
        setUpdating(true);
        setActionMessage('');
        setActionMessageType('');

        try {
            let imageUrl = editImageUrl;

            // Si seleccionamos una nueva imagen, primero la subimos.
            if (editSelectedImage) {
                imageUrl = await uploadPostImage(editSelectedImage);
            };

            // Actualizamos la publicación en Supabase.
            const updatedPost = await updatePost(editingPostId, editContent, imageUrl);
            // Actualizamos la publicación en el estado local.
            setPosts((prevPosts) => prevPosts.map((post) => post.id === editingPostId ? 
                {
                    ...post,
                    content: updatedPost.content,
                    image_url: updatedPost.image_url
                } : post
            ))

            handleCancelEdit();
            setActionMessage('Publicación actualizada correctamente.');
            setActionMessageType('success');
        } catch (error) {
            console.error('Error al actualizar publicación:', error);

            setActionMessage(error instanceof Error ? error.message : 'No se pudo actualizar la publicación.');
            setActionMessageType('error');
        } finally {
            setUpdating(false);
        }
    };

    function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setPublishMessage('Solo se permiten imágenes JPG, PNG o WEBP.')
            event.target.value = '';
            return;
        };

        if (file.size > 5 * 1024 * 1024) {
            setPublishMessage('La imagen no debe superar los 5 MB.');
            event.target.value = '';
            return;
        };

        setPublishMessage('');
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    function removeSelectedImage() {
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        };

        setSelectedImage(null);
        setImagePreview(null);
    };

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

    function formatEventDate(date: string | null | undefined) {
        if (!date) return 'Fecha por confirmar';
        const match = date.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) return 'Fecha por confirmar';
        const [, year, month, day] = match;
        return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('es-PE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    function formatDate(date: string) {
        return new Date(date).toLocaleString('es-PE', {
            timeZone: 'America/Lima',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="p-5 lg:p-7">
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,900px)_320px] gap-20 w-full">
                {/* Feed principal */}
                <section className="min-w-0">
                    {/* Bienvenida */}
                    <div className="mb-6">
                        <p className="text-xs font-medium text-blue-600 mb-1">TU ESPACIO PROFESIONAL</p>
                        <h1 className="text-2xl font-bold text-[#102F60]">¡Hola, {firstName}! 👋</h1>
                        <p className="text-sm text-slate-500 mt-1">Descubre lo que está pasando en tu comunidad.</p>
                    </div>

                    {/* Crear publicación (interfaz provisional) */}
                    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm mb-5">
                        <div className="flex items-center gap-3">
                            {currentUserAvatar ? (
                                <img
                                    src={currentUserAvatar}
                                    alt={firstName}
                                    className="w-10 h-10 rounded-full object-cover shrink-0"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-semibold shrink-0">
                                    {firstName.charAt(0).toUpperCase()}
                                </div>
                            )}
                            
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="¿Qué estás aprendiendo o compartiendo hoy?"
                                rows={3}
                                maxLength={5000}
                                className="flex-1 resize-none rounded-lg bg-slate-100 px-4 py-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition"
                            />
                        </div>
                        
                        {imagePreview && (
                            <div className="relative mt-3 w-fit">
                                <img src={imagePreview} alt="Vista previa" className="max-h-64 max-w-full rounded-lg object-contain"/>

                                <button
                                    type="button"
                                    onClick={removeSelectedImage}
                                    className="absolute -right-2 -top-2 rounded-full bg-slate-900 p-1 text-white hover:bg-red-600 transition"
                                    aria-label="Eliminar imagen seleccionada"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}

                        <div className="border-t border-slate-100 pt-3 mt-3 flex justify-between items-center">
                            <label className="flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 transition">
                                <ImagePlus size={17} />
                                Agregar imagen
                                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden"/>
                            </label>
                            
                            <button 
                                type="button"
                                onClick={handleCreatePost} 
                                disabled={publishing || (!content.trim() && !selectedImage)}
                                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Send size={14} />
                                {publishing ? 'Publicando...' : 'Publicar'}
                            </button>
                        </div>

                        {publishMessage && (
                            <p className="mt-3 text-xs text-slate-500">{publishMessage}</p>
                        )}
                    </div>

                    {/* Publicaciones */}
                    <div className="space-y-4">
                        {actionMessage && (
                            <div className={`rounded-lg border px-4 py-3 text-sm ${actionMessageType === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
                                {actionMessage}
                            </div>
                        )}

                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-bold text-[#102F60]">Publicaciones recientes</h2>
                        </div>

                        {loading && (
                            <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
                                <p className="text-sm text-slate-500">Cargando publicaciones...</p>
                            </div>
                        )}

                        {!loading && errorMessage && (
                            <div className="bg-white rounded-xl p-6 border border-red-100">
                                <p className="text-sm text-red-600">{errorMessage}</p>
                            </div>
                        )}

                        {!loading && !errorMessage && posts.length === 0 && (
                            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
                                <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4 text-blue-600"> <MessageCircle size={25} /></div>
                                <h3 className="text-sm font-semibold text-slate-800">Todavía no hay publicaciones</h3>
                                <p className="text-xs text-slate-500 mt-2">¡Sé el primero en compartir algo con la comunidad!</p>
                            </div>
                        )}

                        {!loading && !errorMessage && posts.map((post) => (
                            <article key={post.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                                <div className="flex items-center justify-between gap-3 mb-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <Link to={`/profile/${post.user_id}`} className="shrink-0">
                                            {post.users?.avatar_url ? (
                                                <img src={post.users.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full object-cover"/>
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold">
                                                    {post.users?.first_name?.charAt(0) ?? 'U'}
                                                </div>
                                            )}
                                        </Link>

                                        <div className="min-w-0">
                                            <Link to={`/profile/${post.user_id}`} className="text-xs font-semibold text-slate-800 hover:text-blue-600 transition block truncate">
                                                {post.users?.first_name} {post.users?.last_name}
                                            </Link>
                                            <p className="text-[10px] text-slate-400 mt-0.5">{formatDate(post.created_at)}</p>
                                        </div>
                                    </div>

                                    {currentUserId === post.user_id ? (
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleStartEdit(post)}
                                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                                title="Editar publicación"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeletePost(post.id)}
                                                className="text-gray-400 hover:text-red-600 transition-colors"
                                                title="Eliminar publicación"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    ) : (
                                        <FollowButton
                                            targetUserId={post.user_id}
                                            currentUserId={currentUserId}
                                            isFollowing={followingIds.has(post.user_id)}
                                            onToggle={handleToggleFollow}
                                        />
                                    )}
                                </div>

                                {editingPostId === post.id ? (
                                    <div className="space-y-4">
                                        {/* Contenido editable */}
                                        <textarea
                                            value={editContent}
                                            onChange={(e) => setEditContent(e.target.value)}
                                            placeholder="¿Qué quieres compartir?"
                                            rows={4}
                                            className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />

                                        {/* Vista previa de imagen */}
                                        {editImagePreview && (
                                            <div className="relative">
                                                <img src={editImagePreview} alt="Vista previa" className="w-full max-h-[400px] rounded-lg object-contain"/>

                                                <button
                                                    type="button"
                                                    onClick={handleRemoveEditImage}
                                                    className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
                                                    title="Quitar imagen"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}

                                        {/* Seleccionar nueva imagen */}
                                        <div>
                                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50">
                                                <ImagePlus size={17} />
                                                {editImagePreview ? 'Cambiar imagen' : 'Agregar imagen'}
                                                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleEditImageChange} className="hidden"/>
                                            </label>
                                        </div>

                                        {/* Acciones */}
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                disabled={updating}
                                                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                                            >
                                                Cancelar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleUpdatePost}
                                                disabled={updating || (!editContent.trim() && !editImageUrl && !editSelectedImage)}
                                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {updating ? 'Guardando...' : 'Guardar cambios'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <p className="whitespace-pre-wrap text-gray-700">{post.content}</p>

                                        {post.image_url && (
                                            <img src={post.image_url} alt="Imagen de publicación" className="mt-3 w-full max-h-[500px] rounded-lg object-contain"/>
                                        )}
                                    </>
                                )}

                                <div className="border-t border-slate-100 pt-3 mt-3">
                                    <div className="flex items-center gap-5 text-sm text-slate-500">
                                        <ReactionButtons
                                            postId={post.id}
                                            postOwnerId={post.user_id}
                                            currentUserId={currentUserId}
                                            initialSummary={reactionsByPost[post.id] ?? EMPTY_REACTION_SUMMARY}
                                        />

                                        <Link
                                            to={`/posts/${post.id}`}
                                            className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"
                                            title="Ver comentarios"
                                        >
                                            <MessageCircle size={18} />
                                            <span>{commentCountsByPost[post.id] ?? 0}</span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="flex justify-end mt-3">
                                    <Link to={`/posts/${post.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                                        Ver publicación →
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {showDeleteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600"><Trash2 size={22} /></div>
                            <h2 className="text-center text-lg font-bold text-slate-800">¿Eliminar publicación?</h2>
                            <p className="mt-2 text-center text-sm text-slate-500">Esta acción eliminará tu publicación y no podrás recuperarla.</p>

                            <div className="mt-6 flex justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDeleteModal(false)
                                        setPostToDelete(null)
                                    }}
                                    disabled={deleting}
                                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    onClick={confirmDeletePost}
                                    disabled={deleting}
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Panel derecho */}
                <aside className="hidden xl:block sticky top-[88px] self-start space-y-4">
                    <div className="bg-[#102F60] rounded-xl p-5 text-white">
                        <p className="text-[10px] font-semibold tracking-wider text-blue-300">CERTUS TECH-CONNECT</p>
                        <h3 className="text-lg font-bold mt-3 leading-snug">Aprende, comparte y conecta.</h3>
                        <p className="text-xs text-blue-100 mt-2 leading-relaxed">Construye tu comunidad profesional y descubre nuevas oportunidades.</p>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#102F60]">Próximos eventos</h3>
                            <Link to="/events" className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5">
                                Ver todos
                                <ArrowRight size={12} />
                            </Link>
                        </div>

                        {upcomingEvents.length === 0 ? (
                            <p className="text-xs text-slate-500 mt-2">Aquí encontrarás los próximos eventos y hackathons.</p>
                        ) : (
                            <div className="mt-3 space-y-2.5">
                                {upcomingEvents.map((ev) => (
                                    <Link
                                        key={ev.id}
                                        to={`/events/${ev.id}`}
                                        className="block rounded-lg border border-slate-100 p-2.5 hover:border-blue-200 hover:bg-blue-50/40 transition"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                                                ev.type === 'HACKATHON'
                                                    ? 'bg-indigo-50 text-indigo-700'
                                                    : 'bg-sky-50 text-sky-700'
                                            }`}>
                                                {ev.type === 'HACKATHON' ? 'Hackathon' : 'Evento'}
                                            </span>
                                            <span className="text-[10px] text-slate-400">{ev.modality}</span>
                                        </div>
                                        <p className="text-xs font-semibold text-slate-800 mt-1.5 line-clamp-1">{ev.title}</p>
                                        <p className="text-[10px] text-slate-500 mt-1 inline-flex items-center gap-1">
                                            <CalendarDays size={11} className="text-slate-400" />
                                            {formatEventDate(ev.event_date)}
                                        </p>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#102F60]">Amplía tu comunidad</h3>
                            <Link to="/discover" className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5">
                                Ver más
                                <ArrowRight size={12} />
                            </Link>
                        </div>

                        {suggestedPeople.length === 0 ? (
                            <p className="text-xs text-slate-500 mt-2">Conecta con otros estudiantes y descubre nuevos perfiles.</p>
                        ) : (
                            <div className="mt-3 space-y-3">
                                {suggestedPeople.map((person) => {
                                    const personName = `${person.first_name} ${person.last_name}`.trim();
                                    const personInitials = `${person.first_name.charAt(0)}${person.last_name.charAt(0)}`.toUpperCase();
                                    const subtext = person.commonTechs.length > 1
                                        ? `${person.commonTechs.length} tech en común`
                                        : person.commonTechs.length === 1
                                            ? `${person.commonTechs[0]} en común`
                                            : person.academic_cycle || 'Estudiante de TI';

                                    return (
                                        <div key={person.id} className="flex items-center justify-between gap-2.5">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <Link to={`/profile/${person.id}`} className="shrink-0">
                                                    {person.avatar_url ? (
                                                        <img src={person.avatar_url} alt={personName} className="w-9 h-9 rounded-full object-cover" />
                                                    ) : (
                                                        <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-semibold">
                                                            {personInitials}
                                                        </div>
                                                    )}
                                                </Link>
                                                <div className="min-w-0">
                                                    <Link to={`/profile/${person.id}`} className="block truncate text-xs font-semibold text-slate-800 hover:text-blue-600 transition">
                                                        {personName}
                                                    </Link>
                                                    <p className="truncate text-[10px] text-slate-500">{subtext}</p>
                                                </div>
                                            </div>

                                            <FollowButton
                                                targetUserId={person.id}
                                                currentUserId={currentUserId}
                                                isFollowing={followingIds.has(person.id)}
                                                onToggle={handleToggleFollow}
                                                className="px-2.5 py-1 text-[11px]"
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default FeedPage;