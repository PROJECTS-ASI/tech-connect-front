import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../../../lib/supabase'

interface AuthContextValue {
    session: Session | null
    user: User | null
    loading: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let isMounted = true

        supabase.auth
            .getSession()
            .then(({ data }) => {
                if (!isMounted) return
                setSession(data.session ?? null)
            })
            .finally(() => {
                if (isMounted) setLoading(false)
            })

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, nextSession) => {
                if (!isMounted) return
                setSession(nextSession ?? null)
                setLoading(false)
            }
        )

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    return (
        <AuthContext.Provider
            value={{
                session,
                user: session?.user ?? null,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth debe utilizarse dentro de un AuthProvider.')
    }
    return context
}
