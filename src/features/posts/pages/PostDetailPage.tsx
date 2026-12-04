
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MessageCircle, ThumbsDown, ThumbsUp } from 'lucide-react'
import { getPostById } from '../services/postService'

function PostDetailPage() {
    const { postId } = useParams();

    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!postId) return;

        const loadPost = async () => {
            try {
                setLoading(true);
                setError('');

                const data = await getPostById(postId);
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

    if (loading) {
        return <div className="p-7 text-slate-500">Cargando publicación...</div>
    };

    if (error || !post) {
        return <div className="p-7 text-red-500">{error || 'Publicación no encontrada.'}</div>
    };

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
                    {/* Autor */}
                    <div className="flex items-center gap-3">
                        {author?.avatar_url ? (
                            <img
                                src={author.avatar_url}
                                alt={fullName}
                                className="w-11 h-11 rounded-full object-cover"
                            />
                        ) : (
                            <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-semibold">
                                {fullName.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <div>
                            <p className="font-semibold text-slate-800">
                                {fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                                {author?.academic_cycle || 'Estudiante de TI'}
                            </p>
                        </div>
                    </div>

                    {/* Contenido */}
                    <p className="text-slate-700 mt-4 whitespace-pre-wrap">
                        {post.content}
                    </p>

                    {/* Imagen */}
                    {post.image_url && (
                        <div className="mt-4">
                            <img
                                src={post.image_url}
                                alt="Imagen de la publicación"
                                className="w-full max-h-[500px] object-contain rounded-lg"
                            />
                        </div>
                    )}

                    {/* Interacciones */}
                    <div className="border-t border-slate-100 pt-3 mt-4">
                        <div className="flex items-center gap-5 text-sm text-slate-500">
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
                </article>
            </div>
        </div>
    );
};

export default PostDetailPage;