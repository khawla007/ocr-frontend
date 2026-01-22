'use client'

import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'

export default function NewVisaApplicationPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute requireEmailVerified={true}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  href="/dashboard"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  ← Dashboard
                </Link>
                <h1 className="text-3xl font-bold text-gray-900">New Visa Application</h1>
              </div>
              <div className="text-gray-600">
                Applying as: {user?.email}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="bg-white shadow-lg rounded-lg p-8">
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Start Your Visa Application
                </h2>
                <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                  Our streamlined visa application process will guide you through each step.
                  Upload your documents, fill in your information, and track your application status in real-time.
                </p>

                {/* Application Steps Preview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-blue-600 font-bold text-xl">1</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Select Destination</h3>
                    <p className="text-sm text-gray-600 mt-1">Choose your visa type and destination country</p>
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-blue-600 font-bold text-xl">2</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Personal Information</h3>
                    <p className="text-sm text-gray-600 mt-1">Fill in your personal and travel details</p>
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-blue-600 font-bold text-xl">3</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Upload Documents</h3>
                    <p className="text-sm text-gray-600 mt-1">Upload required documents for OCR processing</p>
                  </div>

                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-blue-600 font-bold text-xl">4</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Review & Submit</h3>
                    <p className="text-sm text-gray-600 mt-1">Review your application and submit</p>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Ready to get started?</h3>
                  <Link
                    href="/visa/application"
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Begin Application
                  </Link>
                  <p className="text-sm text-gray-500 mt-3">
                    You can save your progress and return anytime
                  </p>
                </div>

                {/* Features */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <h4 className="font-medium text-gray-900">OCR Technology</h4>
                    </div>
                    <p className="text-sm text-gray-600">Advanced OCR scans your documents for accuracy</p>
                  </div>

                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h4 className="font-medium text-gray-900">Real-time Tracking</h4>
                    </div>
                    <p className="text-sm text-gray-600">Track your application status in real-time</p>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      <svg className="w-5 h-5 text-purple-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      <h4 className="font-medium text-gray-900">Secure & Private</h4>
                    </div>
                    <p className="text-sm text-gray-600">Your data is encrypted and always secure</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}