'use client'

import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import EnhancedPassportOCR from './EnhancedPassportOCR'

interface PassportOCRUploadProps {
  onPassportScanned?: (passportData: any) => void
}

export default function PassportOCRUpload({ onPassportScanned }: PassportOCRUploadProps) {
  const [error, setError] = useState('')

  const handleEnhancedOCRComplete = (ocrDataArray: any[]) => {
    // Handle array of OCR results (front/back or single PDF pages)
    const passportData = {
      documents: ocrDataArray,
      processingComplete: true
    }

    onPassportScanned?.(passportData)
  }

  const handleEnhancedOCRError = (errorMessage: string) => {
    setError(errorMessage)
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Passport OCR Scan</h2>
          <p className="mt-2 text-gray-600">
            Upload passport images or PDF for automatic data extraction
          </p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <EnhancedPassportOCR
            onOCRComplete={handleEnhancedOCRComplete}
            onError={handleEnhancedOCRError}
          />
        </div>
      </div>
    </div>
  )
}
