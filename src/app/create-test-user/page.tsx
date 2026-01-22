'use client'

import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'

// This is a utility page to create a test user
// Remove this page in production!

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default function CreateTestUserPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const createTestUser = async () => {
    setIsLoading(true)
    setError('')
    setResult('')

    try {
      console.log('Creating test user...')

      const testEmail = 'testuser@atlys.com'
      const testPassword = 'TestUser123!'
      const fullName = 'Test User'
      const phone = '+1234567890'

      // Create user with email verification disabled for testing
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
          },
          // Skip email verification for testing
          emailRedirectTo: `${window.location.origin}/dashboard`
        }
      })

      if (error) {
        throw error
      }

      console.log('User created:', data.user)

      // Create profile entry
      if (data.user?.id) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            full_name: fullName,
            phone: phone,
          })

        if (profileError) {
          console.warn('Profile creation warning:', profileError)
        }
      }

      setResult(`
        ✅ Test User Created Successfully!

        Email: ${testEmail}
        Password: ${testPassword}
        User ID: ${data.user?.id}

        Check your Supabase dashboard:
        https://supabase.com/dashboard/project/erofalybqrfetbxpmqwt/auth/users
      `)

      // Automatically verify the user (for testing purposes only)
      if (data.user?.id && !data.user.email_confirmed_at) {
        console.log('Attempting to verify user...')
        try {
          const { data: verifyData, error: verifyError } = await supabase.auth.admin.updateUserById(
            data.user.id,
            { email_confirm: true }
          )

          if (verifyError) {
            console.warn('User verification warning:', verifyError)
            setResult(prev => prev + '\n⚠️ User created but not automatically verified.')
          } else {
            console.log('User verified:', verifyData)
            setResult(prev => prev + '\n✅ User automatically verified!')
          }
        } catch (verifyErr) {
          console.warn('Auto-verification failed:', verifyErr)
        }
      }

    } catch (err) {
      console.error('Error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const createAdminUser = async () => {
    setIsLoading(true)
    setError('')
    setResult('')

    try {
      const testEmail = 'admin@atlys.com'
      const testPassword = 'AdminUser123!'
      const fullName = 'Admin User'
      const phone = '+1234567891'

      // Create admin user
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: testPassword,
        options: {
          data: {
            full_name: fullName,
            phone: phone,
            role: 'admin'
          },
          emailRedirectTo: `${window.location.origin}/dashboard`
        }
      })

      if (error) {
        throw error
      }

      // Create profile
      if (data.user?.id) {
        await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            full_name: fullName,
            phone: phone,
          })
      }

      setResult(`
        ✅ Admin User Created Successfully!

        Email: ${testEmail}
        Password: ${testPassword}
        User ID: ${data.user?.id}
      `)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Create Test User (Development Only)</h1>
        <p className="text-gray-600 mb-6">
          This page creates test users for development and testing purposes.
        </p>

        <div className="space-y-4">
          <div className="border-l-4 border-blue-500 pl-4">
            <h3 className="font-medium text-gray-900">Standard User</h3>
            <p className="text-sm text-gray-600">testuser@atlys.com / TestUser123!</p>
          </div>

          <div className="border-l-4 border-green-500 pl-4">
            <h3 className="font-medium text-gray-900">Admin User</h3>
            <p className="text-sm text-gray-600">admin@atlys.com / AdminUser123!</p>
          </div>
        </div>

        <div className="flex space-x-4 mt-6">
          <button
            onClick={createTestUser}
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create Standard User'}
          </button>

          <button
            onClick={createAdminUser}
            disabled={isLoading}
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create Admin User'}
          </button>
        </div>

        {result && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <h3 className="font-medium text-green-800 mb-2">Success!</h3>
            <pre className="text-sm text-green-700 whitespace-pre-wrap">{result}</pre>
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <h3 className="font-medium text-red-800 mb-2">Error</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-gray-200">
          <a
            href="/dashboard"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Go to Dashboard
          </a>
          <span className="mx-2 text-gray-300">|</span>
          <a
            href="/auth/login"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Go to Login
          </a>
        </div>
      </div>
    </div>
  )
}