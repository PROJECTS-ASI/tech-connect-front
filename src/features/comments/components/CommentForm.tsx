
import { useState } from 'react';
import { Send, X } from 'lucide-react';

interface CommentFormProps {
    onSubmit: (content: string) => void;
    placeholder?: string;
    buttonText?: string;
    initialValue?: string;
    onCancel?: () => void;
}

export default function CommentForm({
    onSubmit,
    placeholder = 'Escribe un comentario...',
    buttonText = 'Comentar',
    initialValue = '',
    onCancel
}: CommentFormProps) {
    const [content, setContent] = useState(initialValue);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const trimmedContent = content.trim();

        if (!trimmedContent) return;

        onSubmit(trimmedContent);
        setContent('');
    };

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={placeholder}
                rows={3}
                maxLength={1000}
                className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />

            <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                    {content.length}/1000
                </span>

                <div className="flex items-center gap-2">
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                        >
                            <X size={16} />
                            Cancelar
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={!content.trim()}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send size={15} />
                        {buttonText}
                    </button>
                </div>
            </div>
        </form>
    );
}
