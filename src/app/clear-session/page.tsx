'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ClearSessionPage() {
  const [isClearing, setIsClearing] = useState(false)
  const router = useRouter()

  const clearAllSessions = async () => {
    setIsClearing(true)

    try {
      // Clear all localStorage
      localStorage.clear()

      // Clear all sessionStorage
      sessionStorage.clear()

      // Clear all cookies
      document.cookie.split(";").forEach(function(c) {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/");
      });

      // Force reload
      window.location.replace('/')
    } catch (error) {
      console.error('Error clearing session:', error)
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Clear Session</h1>

        <div className="space-y-4">
          <div className="border-l-4 border-yellow-500 pl-4">
            <h3 className="font-medium text-gray-900">Session Reset</h3>
            <p className="text-sm text-gray-600">
              This will clear all stored authentication data and reload the page.
            </p>
          </div>
        </div>

        <button
          onClick={clearAllSessions}
          disabled={isClearing}
          className="w-full mt-6 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isClearing ? 'Clearing...' : 'Clear All Sessions & Reload'}
        </button>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            After clearing, you can register a new account or try logging in again.
          </p>
        </div>
      </div>
    </div>
  )
}