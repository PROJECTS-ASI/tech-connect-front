import { CircleHelp, ShieldCheck, X } from 'lucide-react'

export type InfoModalType = 'help' | 'privacy'

interface InfoModalProps {
    type: InfoModalType
    onClose: () => void
}

function InfoModal({ type, onClose }: InfoModalProps) {
    const isHelp = type === 'help'

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[#102F60]">
                        {isHelp ? (
                            <CircleHelp size={20} className="text-blue-600" />
                        ) : (
                            <ShieldCheck size={20} className="text-blue-600" />
                        )}
                        <h2 className="text-base font-bold">
                            {isHelp
                                ? 'Ayuda y normas de la comunidad'
                                : 'Privacidad y términos de uso'}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="text-slate-400 hover:text-slate-600 transition"
                    >
                        <X size={18} />
                    </button>
                </div>

                {isHelp ? (
                    <div className="space-y-4 text-xs leading-relaxed text-slate-600">
                        <div>
                            <h3 className="font-semibold text-slate-800 mb-1.5">
                                ¿Qué puedes hacer en CERTUS Tech-Connect?
                            </h3>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Publicar proyectos, consultas y aprendizajes con texto e imagen.</li>
                                <li>Reaccionar, comentar y responder en publicaciones de otros estudiantes.</li>
                                <li>Descubrir compañeros con tecnologías en común y seguir sus perfiles.</li>
                                <li>Explorar concursos, eventos y hackathons e inscribirte en un clic.</li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-800 mb-1.5">
                                Normas de convivencia
                            </h3>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Mantén un trato respetuoso y constructivo en publicaciones y comentarios.</li>
                                <li>Comparte contenido pertinente a tu formación tecnológica y proyectos.</li>
                                <li>Evita spam, plagio o información personal sensible de terceros.</li>
                            </ul>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                        <p>
                            <strong>CERTUS Tech-Connect</strong> es una red social académica diseñada para
                            conectar a estudiantes y egresados de Tecnología de la Información.
                        </p>
                        <ul className="list-disc pl-4 space-y-1.5">
                            <li>
                                <strong>Datos de perfil:</strong> tu nombre, ciclo, biografía, avatar y stack
                                tecnológico son visibles para los usuarios autenticados de la comunidad.
                            </li>
                            <li>
                                <strong>Control de contenido:</strong> solo tú puedes editar o eliminar tus
                                publicaciones, comentarios y registros en eventos.
                            </li>
                            <li>
                                <strong>Uso responsable:</strong> al usar la plataforma aceptas respetar a la
                                comunidad y hacer un uso académico adecuado de los recursos compartidos.
                            </li>
                        </ul>
                    </div>
                )}

                <div className="mt-5 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                    >
                        Entendido
                    </button>
                </div>
            </div>
        </div>
    )
}

export default InfoModal
