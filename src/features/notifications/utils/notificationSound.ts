let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null

    const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext

    if (!AudioCtx) return null

    if (!audioContext) {
        audioContext = new AudioCtx()
    }

    return audioContext
}

// Reproduce un sonido corto y suave de campana (chime) usando Web Audio API
export function playNotificationSound() {
    try {
        const ctx = getAudioContext()
        if (!ctx) return

        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {})
        }

        const now = ctx.currentTime

        // Dos notas suaves estilo campana (A5 -> E6)
        const notes = [
            { frequency: 880, start: 0, duration: 0.35, gain: 0.12 },
            { frequency: 1318.51, start: 0.08, duration: 0.42, gain: 0.1 },
        ]

        for (const note of notes) {
            const oscillator = ctx.createOscillator()
            const gainNode = ctx.createGain()

            oscillator.type = 'sine'
            oscillator.frequency.setValueAtTime(note.frequency, now + note.start)

            gainNode.gain.setValueAtTime(0.0001, now + note.start)
            gainNode.gain.exponentialRampToValueAtTime(note.gain, now + note.start + 0.015)
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration)

            oscillator.connect(gainNode)
            gainNode.connect(ctx.destination)

            oscillator.start(now + note.start)
            oscillator.stop(now + note.start + note.duration + 0.02)
        }
    } catch {
        // Si el navegador bloquea el audio por política de autoplay, ignoramos en silencio
    }
}
