import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import { LoadingState } from '../ui/PageState'

/** Route guard: requires a session and (optionally) a specific role. */
export function RequireRole({ role, children }: { role?: 'student' | 'admin'; children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingState label="Checking your session…" />
  if (!session) return <Navigate to={role === 'admin' ? '/admin-login' : '/login'} state={{ from: location }} replace />
  if (role === 'admin' && profile?.role !== 'admin') return <Navigate to="/student" replace />
  if (role === 'student' && profile?.role === 'admin') return <Navigate to="/admin" replace />
  return <>{children}</>
}
