'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import { X, CheckCircle, Info, AlertCircle, Mail } from 'lucide-react'

// Toast types
export type ToastType = 'success' | 'error' | 'info' | 'email_verification'

interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
  userEmail?: string
  onResendEmail?: () => void
}

interface ToasterContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

const ToasterContext = createContext<ToasterContextType | undefined>(undefined)

export const useToaster = () => {
  const context = useContext(ToasterContext)
  if (!context) {
    throw new Error('useToaster must be used within a ToasterProvider')
  }
  return context
}

export const ToasterProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { ...toast, id }
    setToasts(prev => [...prev, newToast])

    // Auto remove toast after duration
    const duration = toast.duration || 5000
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }

  return (
    <ToasterContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToasterContext.Provider>
  )
}

interface ToastContainerProps {
  toasts: Toast[]
  removeToast: (id: string) => void
}

const ToastContainer = ({ toasts, removeToast }: ToastContainerProps) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  )
}

interface ToastItemProps {
  toast: Toast
  onRemove: (id: string) => void
}

const ToastItem = ({ toast, onRemove }: ToastItemProps) => {
  const [isVisible, setIsVisible] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  useEffect(() => {
    // Trigger entrance animation
    setIsVisible(true)
  }, [])

  const handleClose = () => {
    setIsVisible(false)
    setTimeout(() => onRemove(toast.id), 300)
  }

  const handleResendEmail = async () => {
    if (!toast.userEmail || !toast.onResendEmail || isResending) return

    setIsResending(true)
    setResendSuccess(false)

    try {
      await toast.onResendEmail()
      setResendSuccess(true)
      setTimeout(() => setResendSuccess(false), 3000)
    } catch (error) {
      console.error('Error resending email:', error)
    } finally {
      setIsResending(false)
    }
  }

  const getToastStyles = () => {
    const baseStyles = `
      relative flex items-start p-4 rounded-lg shadow-lg border pointer-events-auto
      transform transition-all duration-300 ease-out
      max-w-md w-full bg-white
      ${isVisible ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'}
    `

    switch (toast.type) {
      case 'success':
        return `${baseStyles} border-green-200 bg-green-50`
      case 'error':
        return `${baseStyles} border-red-200 bg-red-50`
      case 'info':
        return `${baseStyles} border-blue-200 bg-blue-50`
      case 'email_verification':
        return `${baseStyles} border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-purple-50`
      default:
        return baseStyles
    }
  }

  const getIcon = () => {
    const iconClass = "w-6 h-6 flex-shrink-0 mt-0.5"

    switch (toast.type) {
      case 'success':
        return <CheckCircle className={`${iconClass} text-green-600`} />
      case 'error':
        return <AlertCircle className={`${iconClass} text-red-600`} />
      case 'info':
        return <Info className={`${iconClass} text-blue-600`} />
      case 'email_verification':
        return <Mail className={`${iconClass} text-blue-600`} />
      default:
        return <Info className={`${iconClass} text-gray-600`} />
    }
  }

  const getTitleColor = () => {
    switch (toast.type) {
      case 'success':
        return 'text-green-800'
      case 'error':
        return 'text-red-800'
      case 'info':
        return 'text-blue-800'
      case 'email_verification':
        return 'text-blue-900'
      default:
        return 'text-gray-800'
    }
  }

  return (
    <div className={getToastStyles()}>
      {/* Close button */}
      <button
        onClick={handleClose}
        className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Icon */}
      <div className="flex-shrink-0 mr-3">
        {getIcon()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className={`font-semibold ${getTitleColor()}`}>
          {toast.title}
        </h4>

        {toast.message && (
          <p className="mt-1 text-sm text-gray-600">
            {toast.message}
          </p>
        )}

        {/* Email verification specific content */}
        {toast.type === 'email_verification' && toast.userEmail && (
          <div className="mt-2 space-y-2">
            <div className="p-2 bg-white rounded-lg border border-blue-200">
              <p className="text-xs text-gray-600 mb-1">Verification email sent to:</p>
              <p className="font-semibold text-blue-600 text-sm">{toast.userEmail}</p>
            </div>

            <div className="text-xs text-gray-600 space-y-1">
              <p>• Check your spam folder if you don't see the email</p>
              <p>• The verification link will expire in 24 hours</p>
            </div>

            {/* Resend email button */}
            {toast.onResendEmail && (
              <button
                onClick={handleResendEmail}
                disabled={isResending}
                className="mt-2 flex items-center gap-2 text-xs border border-blue-300 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Mail className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                <span>{isResending ? 'Sending...' : 'Resend Email'}</span>
              </button>
            )}

            {/* Resend success message */}
            {resendSuccess && (
              <div className="text-xs p-1.5 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 font-medium">✓ Email resent successfully!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// Hook for adding email verification toast
export const useEmailVerificationToast = () => {
  const { addToast } = useToaster()

  const showEmailVerificationToast = (userEmail: string, onResendEmail?: () => void) => {
    addToast({
      type: 'email_verification',
      title: '📧 Check Your Email',
      message: 'We have sent a verification link to your email address. Please check your inbox and click the link to activate your account.',
      userEmail,
      duration: 10000, // 10 seconds for email verification
      onResendEmail
    })
  }

  return { showEmailVerificationToast }
}