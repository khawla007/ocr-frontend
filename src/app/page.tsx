'use client'

import { useAuth } from '@/contexts/AuthContext'
import { LoginForm } from '@/components/auth/LoginForm'
import VisaApplication from '@/components/visa/VisaApplication'
import AtlysLanding from '@/components/atlys/AtlysLanding'

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Both authenticated and non-authenticated users see the landing page
  // Users can start application via countries section
  return <AtlysLanding />
}