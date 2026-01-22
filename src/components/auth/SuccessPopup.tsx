'use client'

import { useState, useEffect } from 'react'
import { Check, X, Mail, RotateCcw } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface SuccessPopupProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  autoClose?: boolean
  autoCloseDelay?: number
  type?: 'success' | 'email_verification'
  userEmail?: string
  onResendEmail?: () => void
}

export default function SuccessPopup({
  isOpen,
  onClose,
  message = "Account created successfully! Please check your email to verify your account.",
  autoClose = true,
  autoCloseDelay = 5000,
  type = 'success',
  userEmail,
  onResendEmail
}: SuccessPopupProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)

      // Auto-close after delay
      if (autoClose) {
        const timer = setTimeout(() => {
          handleClose()
        }, autoCloseDelay)

        return () => clearTimeout(timer)
      }
    } else {
      setIsVisible(false)
    }
  }, [isOpen, autoClose, autoCloseDelay])

  const handleClose = () => {
    setIsVisible(false)
    // Give animation time to complete
    setTimeout(() => {
      onClose()
    }, 300)
  }

  const handleResendEmail = async () => {
    if (!userEmail || isResending) return

    setIsResending(true)
    setResendSuccess(false)

    try {
      // Resend confirmation email
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: userEmail,
      })

      if (error) {
        console.error('Error resending email:', error)
      } else {
        setResendSuccess(true)
        setTimeout(() => setResendSuccess(false), 3000)
      }
    } catch (error) {
      console.error('Error resending email:', error)
    } finally {
      setIsResending(false)
    }
  }

  if (!isOpen && !isVisible) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
      <div
        className={`
          bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full transform transition-all duration-300 ease-out
          ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}
          ${type === 'email_verification' ? 'border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50' : ''}
        `}
      >
        {/* Icon */}
        <div className="flex items-center justify-center w-24 h-24 mx-auto mb-6 transform transition-transform duration-300 ease-out">
          {type === 'email_verification' ? (
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg">
              <Mail className="w-12 h-12 text-white" />
            </div>
          ) : (
            <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
              <Check className="w-10 h-10 text-white" />
            </div>
          )}
        </div>

        {/* Title and Message */}
        <div className="text-center mb-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            {type === 'email_verification' ? '📧 Check Your Email' : 'Account Created Successfully!'}
          </h3>

          {type === 'email_verification' && userEmail && (
            <div className="mb-4 p-3 bg-white rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600 mb-1">Verification email sent to:</p>
              <p className="font-semibold text-blue-600">{userEmail}</p>
            </div>
          )}

          <p className="text-gray-700 leading-relaxed text-lg">
            {type === 'email_verification'
              ? "We've sent a verification link to your email. Please check your inbox and click the link to activate your account."
              : message}
          </p>

          {type === 'email_verification' && (
            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <p>• Check your spam folder if you don't see the email</p>
              <p>• The verification link will expire in 24 hours</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleClose}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
          >
            <span>{type === 'email_verification' ? 'I Got It!' : 'Got it!'}</span>
          </button>

          {type === 'email_verification' && userEmail && (
            <button
              onClick={handleResendEmail}
              disabled={isResending}
              className="w-full flex items-center justify-center space-x-2 border border-blue-300 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RotateCcw className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`} />
              <span>{isResending ? 'Sending...' : 'Resend Email'}</span>
            </button>
          )}

          {resendSuccess && (
            <div className="text-center p-2 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm font-medium">✓ Email resent successfully!</p>
            </div>
          )}
        </div>

        {/* Manual Close X */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}