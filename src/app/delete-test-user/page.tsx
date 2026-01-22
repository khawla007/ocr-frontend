'use client'

import { useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function DeleteTestUserPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const deleteUser = async () => {
    setIsLoading(true)
    setError('')
    setResult('')

    try {
      console.log('Attempting to delete user: khawla@fanaticcoders.com')

      const emailToDelete = 'khawla@fanaticcoders.com'

      // First, try to get the user by email (this requires admin privileges)
      // For now, we'll use a different approach

      // Get all users to find the target user
      const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()

      if (listError) {
        console.warn('Error listing users:', listError)
        throw new Error('Cannot access user list. Please delete manually from Supabase dashboard.')
      }

      // Find the user with the target email
      const targetUser = users.find(user => user.email === emailToDelete)

      if (!targetUser) {
        setResult(`✅ User ${emailToDelete} not found. No deletion needed.`)
        return
      }

      console.log('Found user:', targetUser.id, targetUser.email)

      // Delete the user using admin privileges
      const { error: deleteError } = await supabase.auth.admin.deleteUser(
        targetUser.id
      )

      if (deleteError) {
        console.warn('Delete error:', deleteError)
        throw new Error(`Failed to delete user: ${deleteError.message}`)
      }

      setResult(`✅ Successfully deleted user:

Email: ${emailToDelete}
User ID: ${targetUser.id}
Status: Deleted

You can now test the registration flow again.`)

    } catch (err: any) {
      console.error('Error:', err)
      setError(err.message || 'An error occurred')

      // Provide manual deletion instructions
      setResult(`
❌ Automatic deletion failed. Please delete manually:

1. Go to: https://supabase.com/dashboard/project/erofalybqrfetbxpmqwt/auth/users
2. Find user: khawla@fanaticcoders.com
3. Click the 3-dot menu → Delete user
4. Confirm deletion

Error: ${err.message}
      `)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Delete Test User (Emergency Fix)</h1>
        <p className="text-gray-600 mb-6">
          This page will delete the stuck user account to fix login issues.
        </p>

        <div className="space-y-4">
          <div className="border-l-4 border-red-500 pl-4">
            <h3 className="font-medium text-gray-900">User to Delete</h3>
            <p className="text-sm text-gray-600">khawla@fanaticcoders.com</p>
          </div>

          <div className="border-l-4 border-yellow-500 pl-4">
            <h3 className="font-medium text-gray-900">Warning</h3>
            <p className="text-sm text-gray-600">This will permanently delete the user account and all associated data.</p>
          </div>
        </div>

        <div className="flex space-x-4 mt-6">
          <button
            onClick={deleteUser}
            disabled={isLoading}
            className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Deleting...' : 'Delete User Account'}
          </button>

          <a
            href="/"
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 text-center"
          >
            Go to Home
          </a>
        </div>

        {result && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
            <h3 className="font-medium text-green-800 mb-2">Result</h3>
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
          <p className="text-sm text-gray-500 text-center">
            After deletion, you can test registration again with khawla@fanaticcoders.com
          </p>
        </div>
      </div>
    </div>
  )
}