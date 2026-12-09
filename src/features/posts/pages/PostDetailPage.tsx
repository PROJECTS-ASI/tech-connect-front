
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Pencil, Trash2, X, ImagePlus } from 'lucide-react'
import { deletePost, getPostById, updatePost } from '../services/postService'
import { supabase } from '../../../lib/supabase';
import { uploadPostImage } from '../services/postImageService';
import ReactionButtons from '../../reactions/components/ReactionButtons'
import FollowButton from '../../follows/components/FollowButton'
import { followUser, isFollowing, unfollowUser } from '../../follows/services/followService'
import { EMPTY_REACTION_SUMMARY, getReactionSummary, type ReactionSummary } from '../../reactions/services/reactionService'

import { useComments } from '../../comments/hooks/useComments';
import CommentForm from '../../comments/components/CommentForm';
import CommentList from '../../comments/components/CommentList';

function PostDetailPage() {
    const { postId } = useParams();

    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
    const [reactionSummary, setReactionSummary] = useState<ReactionSummary>(EMPTY_REACTION_SUMMARY);

    const [editingPostId, setEditingPostId] = useState<string | null>(null);
    const [editContent, setEditContent] = useState('');
    const [editImageUrl, setEditImageUrl] = useState<string | null>(null);
    const [editSelectedImage, setEditSelectedImage] = useState<File | null>(null);
    const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
    const [updating, setUpdating] = useState(false);
    const [editError, setEditError] = useState('');
    const [editSuccess, setEditSuccess] = useState('');

    const navigate = useNavigate();
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [postToDelete, setPostToDelete] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    const {
        comments,
        loading: commentsLoading,
        error: commentsError,
        addComment,
        editComment,
        removeComment
    } = useComments(postId ?? '', post?.user_id ?? null, currentUserId);

    const [commentError, setCommentError] = useState('');

    useEffect(() => {
        if (!postId) return;

        const loadPost = async () => {
            try {
                setLoading(true);
                setError('');

                const { data: { user } } = await supabase.auth.getUser();
                const userId = user?.id ?? null;
                setCurrentUserId(userId);

                const [data, summary] = await Promise.all([
                    getPostById(postId),
                    userId ? getReactionSummary(postId, userId) : Promise.resolve(EMPTY_REACTION_SUMMARY),
                ]);

                if (userId && data.user_id !== userId) {
                    setIsFollowingAuthor(await isFollowing(data.user_id, userId));
                } else {
                    setIsFollowingAuthor(false);
                }

                setReactionSummary(summary);
                setPost(data);
            } catch (err) {
                console.error(err);
                setError('No se pudo cargar la publicación.');
            } finally {
                setLoading(false);
            }
        }

        loadPost();
    }, [postId]);

    const isOwner = Boolean(currentUserId && post && currentUserId === post.user_id);

    const handleStartEdit = () => {
        if (!isOwner) return;

        setEditingPostId(post.id);
        setEditContent(post.content);
        setEditImageUrl(post.image_url);
        setEditImagePreview(post.image_url);
        setEditSelectedImage(null);
        setEditError('');
        setEditSuccess('');
    };

    const handleCancelEdit = () => {
        setEditingPostId(null);
        setEditContent('');
        setEditImageUrl(null);
        setEditSelectedImage(null);
        setEditImagePreview(null);
        setEditError('');
    };

    const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setEditError('Solo se permiten imágenes JPG, PNG o WEBP.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setEditError('La imagen no debe superar los 5 MB.');
            return;
        }

        setEditSelectedImage(file);
        setEditImagePreview(URL.createObjectURL(file));
        setEditError('');
    };

    const handleRemoveEditImage = () => {
        setEditSelectedImage(null);
        setEditImageUrl(null);
        setEditImagePreview(null);
    };

    const handleUpdatePost = async () => {
        if (!isOwner) {
            setEditError('No puedes editar publicaciones de otros usuarios.');
            return;
        }

        if (!editContent.trim() && !editSelectedImage && !editImageUrl) {
            setEditError('La publicación debe tener texto o una imagen.');
            return;
        }

        try {
            setUpdating(true);
            setEditError('');

            let imageUrl = editImageUrl;

            if (editSelectedImage) {
                imageUrl = await uploadPostImage(editSelectedImage);
            }

            await updatePost(editingPostId!, editContent, imageUrl);

            const updatedPost = await getPostById(post.id);
            setPost(updatedPost);

            handleCancelEdit();
            setEditSuccess('Publicación actualizada correctamente.');
        } catch (error) {
            console.error(error);
            setEditError('No se pudo actualizar la publicación.');
        } finally {
            setUpdating(false);
        }
    };

    function handleDeletePost(targetPostId: string) {
        if (!isOwner || targetPostId !== post.id) {
            setError('No puedes eliminar publicaciones de otros usuarios.');
            return;
        }

        setPostToDelete(targetPostId);
        setShowDeleteModal(true);
    }

    async function confirmDeletePost() {
        if (!postToDelete || !isOwner || postToDelete !== post.id) {
            setError('No tienes permiso para eliminar esta publicación.');
            setShowDeleteModal(false);
            setPostToDelete(null);
            return;
        }

        try {
            setDeleting(true);

            await deletePost(postToDelete);

            setShowDeleteModal(false);
            setPostToDelete(null);

            navigate('/feed');
        } catch (error) {
            console.error('Error al eliminar publicación:', error);
            setError(
                error instanceof Error
                    ? error.message
                    : 'No se pudo eliminar la publicación.'
            );
            setShowDeleteModal(false);
        } finally {
            setDeleting(false);
        }
    }

    async function handleToggleFollow(targetUserId: string, nextFollowing: boolean) {
        if (nextFollowing) {
            await followUser(targetUserId, currentUserId ?? undefined);
        } else {
            await unfollowUser(targetUserId, currentUserId ?? undefined);
        }

        setIsFollowingAuthor(nextFollowing);
    }

    // Crear un comentario principal
    const handleAddComment = async (content: string) => {
        try {
            setCommentError('');
            await addComment(content);
        } catch (err) {
            setCommentError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo publicar el comentario.'
            );
            throw err;
        }
    };

    // Responder a un comentario
    const handleReplyComment = async (content: string, parentId: string) => {
        try {
            setCommentError('');
            await addComment(content, parentId);
        } catch (err) {
            setCommentError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo publicar la respuesta.'
            );
            throw err;
        }
    };

    // Editar un comentario
    const handleEditComment = async (commentId: string, content: string) => {
        try {
            setCommentError('');
            await editComment(commentId, content);
        } catch (err) {
            setCommentError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo editar el comentario.'
            );
            throw err;
        }
    };

    // Eliminar un comentario
    const handleDeleteComment = async (commentId: string) => {
        try {
            setCommentError('');
            await removeComment(commentId);
        } catch (err) {
            setCommentError(
                err instanceof Error
                    ? err.message
                    : 'No se pudo eliminar el comentario.'
            );
            throw err;
        }
    };

    if (loading) {
        return <div className="p-7 text-slate-500">Cargando publicación...</div>
    }

    if (error || !post) {
        return <div className="p-7 text-red-500">{error || 'Publicación no encontrada.'}</div>
    }

    const author = Array.isArray(post.users) ? post.users[0] : post.users;
    const fullName = author ? `${author.first_name} ${author.last_name}` : 'Usuario';

    return (
        <div className="p-5 lg:p-7">
            <div className="max-w-[900px]">
                <Link
                    to="/feed"
                    className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-5 transition-colors"
                >
                    <ArrowLeft size={18} />
                    Volver al feed
                </Link>

                <article className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        {/* Autor */}
                        <div className="flex items-center gap-3 min-w-0">
                            {author?.avatar_url ? (
                                <img src={author.avatar_url} alt={fullName} className="w-11 h-11 rounded-full object-cover shrink-0" />
                            ) : (
                                <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold shrink-0">
                                    {fullName.charAt(0).toUpperCase()}
                                </div>
                            )}

                            <div className="min-w-0">
                                <p className="font-semibold text-slate-800 truncate">{fullName}</p>
                                <p className="text-xs text-slate-500">
                                    {author?.academic_cycle || 'Estudiante de TI'}
                                </p>
                                <p className="text-xs text-slate-400">
                                    {new Date(post.created_at).toLocaleString('es-PE', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        timeZone: 'America/Lima'
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Acciones */}
                        {isOwner ? (
                            <div className="flex items-center gap-3 pt-1 shrink-0">
                                <button
                                    type="button"
                                    onClick={handleStartEdit}
                                    className="text-slate-400 hover:text-indigo-600 transition-colors"
                                    title="Editar publicación"
                                >
                                    <Pencil size={18} />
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
                                isFollowing={isFollowingAuthor}
                                onToggle={handleToggleFollow}
                            />
                        )}
                    </div>

                    {editingPostId === post.id ? (
                        <div className="mt-4 space-y-4">
                            <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                placeholder="¿Qué quieres compartir?"
                                rows={4}
                                className="w-full border border-slate-200 rounded-lg p-3 text-sm text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-200"
                            />

                            {editImagePreview && (
                                <div className="relative">
                                    <img src={editImagePreview} alt="Vista previa" className="w-full max-h-[500px] object-contain rounded-lg" />

                                    <button
                                        type="button"
                                        onClick={handleRemoveEditImage}
                                        className="absolute top-2 right-2 bg-white rounded-full p-2 shadow text-slate-500 hover:text-red-500"
                                        title="Quitar imagen"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 cursor-pointer">
                                    <ImagePlus size={18} />
                                    Cambiar imagen
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleEditImageChange}
                                        className="hidden"
                                    />
                                </label>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        disabled={updating}
                                        className="px-4 py-2 text-sm text-slate-500 hover:bg-slate-100 rounded-lg"
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleUpdatePost}
                                        disabled={updating}
                                        className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        {updating ? 'Guardando...' : 'Guardar cambios'}
                                    </button>
                                </div>
                            </div>

                            {editError && (
                                <p className="text-sm text-red-500">{editError}</p>
                            )}
                        </div>
                    ) : (
                        <>
                            <p className="text-slate-700 mt-4 whitespace-pre-wrap">{post.content}</p>

                            {post.image_url && (
                                <div className="mt-4">
                                    <img
                                        src={post.image_url}
                                        alt="Imagen de la publicación"
                                        className="w-full max-h-[500px] object-contain rounded-lg"
                                    />
                                </div>
                            )}
                        </>
                    )}

                    {/* Interacciones */}
                    <div className="border-t border-slate-100 pt-3 mt-4">
                        <div className="flex items-center gap-5 text-sm text-slate-500">
                            <ReactionButtons
                                postId={post.id}
                                postOwnerId={post.user_id}
                                currentUserId={currentUserId}
                                initialSummary={reactionSummary}
                            />

                            <div className="flex items-center gap-1.5">
                                <MessageCircle size={18} />
                                <span>{comments.length}</span>
                            </div>
                        </div>
                    </div>
                </article>

                {/* Sección de comentarios */}
                <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-slate-800">
                        Comentarios ({comments.length})
                    </h2>

                    {currentUserId ? (
                        <CommentForm
                            onSubmit={handleAddComment}
                            placeholder="Escribe un comentario..."
                            buttonText="Comentar"
                        />
                    ) : (
                        <p className="text-sm text-slate-500">
                            Debes iniciar sesión para comentar.
                        </p>
                    )}

                    {commentError && (
                        <p className="mt-3 text-sm text-red-500">
                            {commentError}
                        </p>
                    )}

                    <div className="mt-5 border-t border-slate-100 pt-4">
                        {commentsLoading ? (
                            <p className="text-sm text-slate-500">
                                Cargando comentarios...
                            </p>
                        ) : commentsError ? (
                            <p className="text-sm text-red-500">
                                {commentsError}
                            </p>
                        ) : (
                            <CommentList
                                comments={comments}
                                currentUserId={currentUserId}
                                onReply={handleReplyComment}
                                onEdit={handleEditComment}
                                onDelete={handleDeleteComment}
                            />
                        )}
                    </div>
                </section>

                {editSuccess && (
                    <p className="mt-3 text-sm text-green-600">
                        {editSuccess}
                    </p>
                )}

                {showDeleteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                                <Trash2 size={22} />
                            </div>

                            <h2 className="text-center text-lg font-bold text-slate-800">
                                ¿Eliminar publicación?
                            </h2>

                            <p className="mt-2 text-center text-sm text-slate-500">
                                Esta acción eliminará tu publicación y no podrás recuperarla.
                            </p>

                            <div className="mt-6 flex justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        setPostToDelete(null);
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
            </div>
        </div>
    );
}

export default PostDetailPage;
