import { useState, type FormEvent } from 'react'
import { Send, X } from 'lucide-react'

interface CommentFormProps {
    onSubmit: (content: string) => Promise<void> | void
    placeholder?: string
    buttonText?: string
    initialValue?: string
    onCancel?: () => void
}

export default function CommentForm({
    onSubmit,
    placeholder = 'Escribe un comentario...',
    buttonText = 'Comentar',
    initialValue = '',
    onCancel,
}: CommentFormProps) {
    const [content, setContent] = useState(initialValue)
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const trimmedContent = content.trim()
        if (!trimmedContent || submitting) return

        try {
            setSubmitting(true)
            await onSubmit(trimmedContent)
            setContent('')
        } catch {
            // El error se muestra en el contenedor padre; conservamos el texto escrito
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={placeholder}
                rows={3}
                maxLength={1000}
                disabled={submitting}
                className="w-full resize-none rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50"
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
                            disabled={submitting}
                            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                        >
                            <X size={16} />
                            Cancelar
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={submitting || !content.trim()}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send size={15} />
                        {submitting ? 'Enviando...' : buttonText}
                    </button>
                </div>
            </div>
        </form>
    )
}
