import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, MessageCircle, Pencil, Trash2, X } from 'lucide-react';
import type { Post } from '../../../types/PostModel';
import type { User } from '../../../types/UserModel';
import { deletePost, updatePost } from '../../posts/services/postService';
import { uploadPostImage } from '../../posts/services/postImageService';
import ReactionButtons from '../../reactions/components/ReactionButtons';
import {
  EMPTY_REACTION_SUMMARY,
  type ReactionSummary,
} from '../../reactions/services/reactionService';

interface UserPostsListProps {
  posts: Post[];
  profile: User;
  isOwnProfile: boolean;
  currentUserId: string | null;
  reactionsByPost: Record<string, ReactionSummary>;
  commentCountsByPost: Record<string, number>;
  onPostUpdated: (updated: Post) => void;
  onPostDeleted: (postId: string) => void;
}

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function UserPostsList({
  posts,
  profile,
  isOwnProfile,
  currentUserId,
  reactionsByPost,
  commentCountsByPost,
  onPostUpdated,
  onPostDeleted,
}: UserPostsListProps) {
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

  const fullName = `${profile.first_name} ${profile.last_name}`.trim();
  const initials = `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase();

  function handleStartEdit(post: Post) {
    setActionMessage('');
    setActionMessageType('');
    setEditingPostId(post.id);
    setEditContent(post.content ?? '');
    setEditImageUrl(post.image_url);
    setEditSelectedImage(null);
    setEditImagePreview(post.image_url);
  }

  function handleEditImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setActionMessage('Solo se permiten imágenes JPG, PNG o WEBP.');
      setActionMessageType('error');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setActionMessage('La imagen no debe superar los 5 MB.');
      setActionMessageType('error');
      event.target.value = '';
      return;
    }

    if (editImagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreview);
    }

    setActionMessage('');
    setActionMessageType('');
    setEditSelectedImage(file);
    setEditImagePreview(URL.createObjectURL(file));
    event.target.value = '';
  }

  function handleRemoveEditImage() {
    if (editImagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreview);
    }

    setEditSelectedImage(null);
    setEditImageUrl(null);
    setEditImagePreview(null);
  }

  function handleCancelEdit() {
    if (editImagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreview);
    }

    setEditingPostId(null);
    setEditContent('');
    setEditImageUrl(null);
    setEditSelectedImage(null);
    setEditImagePreview(null);
  }

  async function handleUpdatePost() {
    if (!editingPostId) return;
    setUpdating(true);
    setActionMessage('');
    setActionMessageType('');

    try {
      let imageUrl = editImageUrl;

      if (editSelectedImage) {
        imageUrl = await uploadPostImage(editSelectedImage);
      }

      const updated = await updatePost(editingPostId, editContent, imageUrl);
      onPostUpdated(updated as Post);
      handleCancelEdit();
      setActionMessage('Publicación actualizada correctamente.');
      setActionMessageType('success');
    } catch (error) {
      console.error('Error al actualizar publicación:', error);
      setActionMessage(
        error instanceof Error ? error.message : 'No se pudo actualizar la publicación.'
      );
      setActionMessageType('error');
    } finally {
      setUpdating(false);
    }
  }

  function handleDeleteClick(postId: string) {
    setPostToDelete(postId);
    setShowDeleteModal(true);
  }

  async function confirmDeletePost() {
    if (!postToDelete) return;
    setActionMessage('');
    setActionMessageType('');

    try {
      setDeleting(true);
      await deletePost(postToDelete);
      onPostDeleted(postToDelete);

      setShowDeleteModal(false);
      setPostToDelete(null);
      setActionMessage('Publicación eliminada correctamente.');
      setActionMessageType('success');
    } catch (error) {
      console.error('Error al eliminar publicación:', error);
      setActionMessage('No se pudo eliminar la publicación.');
      setActionMessageType('error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#102F60]">
          {isOwnProfile ? 'Mis publicaciones' : `Publicaciones de ${profile.first_name}`}
        </h2>
        <span className="text-xs text-slate-500">
          {posts.length} {posts.length === 1 ? 'publicación' : 'publicaciones'}
        </span>
      </div>

      {actionMessage && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            actionMessageType === 'success'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {actionMessage}
        </div>
      )}

      {posts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <MessageCircle size={22} />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isOwnProfile
              ? 'Todavía no has realizado publicaciones'
              : `${fullName} aún no ha realizado publicaciones`}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {isOwnProfile
              ? 'Comparte tu primera publicación desde el feed para mostrarla aquí.'
              : 'Cuando comparta publicaciones aparecerán en esta sección.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isOwner = currentUserId === post.user_id;

            return (
              <article
                key={post.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                {/* Cabecera del post (estilo Feed) */}
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={fullName}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-600">
                        {initials}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {fullName}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {formatDate(post.created_at)}
                      </p>
                    </div>
                  </div>

                  {isOwner && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(post)}
                        className="text-gray-400 transition-colors hover:text-blue-600"
                        title="Editar publicación"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteClick(post.id)}
                        className="text-gray-400 transition-colors hover:text-red-600"
                        title="Eliminar publicación"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Contenido o formulario de edición inline */}
                {editingPostId === post.id ? (
                  <div className="space-y-4">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="¿Qué quieres compartir?"
                      rows={4}
                      className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    {editImagePreview && (
                      <div className="relative">
                        <img
                          src={editImagePreview}
                          alt="Vista previa"
                          className="max-h-[400px] w-full rounded-lg object-contain"
                        />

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

                    <div>
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50">
                        <ImagePlus size={17} />
                        {editImagePreview ? 'Cambiar imagen' : 'Agregar imagen'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleEditImageChange}
                          className="hidden"
                        />
                      </label>
                    </div>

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
                        disabled={
                          updating ||
                          (!editContent.trim() && !editImageUrl && !editSelectedImage)
                        }
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updating ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {post.content && (
                      <p className="whitespace-pre-wrap text-gray-700">{post.content}</p>
                    )}

                    {post.image_url && (
                      <img
                        src={post.image_url}
                        alt="Imagen de la publicación"
                        className="mt-3 max-h-[500px] w-full rounded-lg object-contain"
                      />
                    )}
                  </>
                )}

                {/* Interacciones */}
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-5 text-sm text-slate-500">
                    <ReactionButtons
                      postId={post.id}
                      postOwnerId={post.user_id}
                      currentUserId={currentUserId}
                      initialSummary={reactionsByPost[post.id] ?? EMPTY_REACTION_SUMMARY}
                    />

                    <Link
                      to={`/posts/${post.id}`}
                      className="flex items-center gap-1.5 transition-colors hover:text-blue-600"
                      title="Ver comentarios"
                    >
                      <MessageCircle size={18} />
                      <span>{commentCountsByPost[post.id] ?? 0}</span>
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex justify-end">
                  <Link
                    to={`/posts/${post.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Ver publicación →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal confirmar eliminación */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!deleting) {
              setShowDeleteModal(false);
              setPostToDelete(null);
            }
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 size={22} />
            </div>
            <h3 className="text-center text-lg font-bold text-slate-800">
              ¿Eliminar publicación?
            </h3>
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
    </section>
  );
}
