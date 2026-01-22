'use client'

import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireEmailVerified?: boolean
}

export function ProtectedRoute({ children, requireEmailVerified = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Redirect to login if not authenticated
        router.push('/auth/login')
        return
      }

      if (requireEmailVerified && !user.email_confirmed_at) {
        // Redirect to email verification if email not confirmed
        router.push('/auth/verify-email')
        return
      }
    }
  }, [user, loading, router, requireEmailVerified])

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Don't render children if redirecting
  if (!user || (requireEmailVerified && !user.email_confirmed_at)) {
    return null
  }

  return <>{children}</>
}