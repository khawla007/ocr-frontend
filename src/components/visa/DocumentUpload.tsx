'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, File, Check, AlertCircle, Loader2 } from 'lucide-react'

interface DocumentFile {
  file: File
  preview: string
  uploaded: boolean
  error?: string
  ocrProcessed?: boolean
  ocrData?: {
    documentType: string
    extractedText: string
    confidence: number
    fields: any
    mrzData?: any
    processingTime?: number
    warnings?: string[]
  }
}

interface DocumentUploadProps {
  onDocumentsChange?: (documents: DocumentFile[]) => void
  maxFiles?: number
  acceptedTypes?: string[]
  maxSize?: number // in bytes
}

export function DocumentUpload({
  onDocumentsChange,
  maxFiles = 5,
  acceptedTypes = ['image/*', 'application/pdf'],
  maxSize = 10 * 1024 * 1024, // 10MB
}: DocumentUploadProps) {
  const [documents, setDocuments] = useState<DocumentFile[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    // Handle rejected files
    rejectedFiles.forEach((rejected) => {
      console.error('Rejected file:', rejected.errors)
    })

    // Process accepted files
    const newDocuments: DocumentFile[] = acceptedFiles.map((file) => {
      const preview = URL.createObjectURL(file)
      return {
        file,
        preview,
        uploaded: false,
      }
    })

    const updatedDocuments = [...documents, ...newDocuments].slice(0, maxFiles)
    setDocuments(updatedDocuments)
    onDocumentsChange?.(updatedDocuments)
  }, [documents, maxFiles, onDocumentsChange])

  const removeDocument = (index: number) => {
    const doc = documents[index]
    URL.revokeObjectURL(doc.preview) // Clean up object URL

    const updatedDocuments = documents.filter((_, i) => i !== index)
    setDocuments(updatedDocuments)
    onDocumentsChange?.(updatedDocuments)
  }

  const uploadDocuments = async () => {
    setIsUploading(true)

    try {
      const uploadPromises = documents.map(async (doc, index) => {
        if (doc.uploaded) return doc

        const formData = new FormData()
        formData.append('file', doc.file)
        formData.append('type', 'passport') // Default type, can be made configurable

        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          })

          if (!response.ok) {
            throw new Error('Upload failed')
          }

          const result = await response.json()

          return {
            ...doc,
            uploaded: true,
            ocrProcessed: result.ocrProcessed,
            ocrData: result.ocrData,
          }
        } catch (error) {
          return {
            ...doc,
            uploaded: false,
            error: 'Upload failed. Please try again.',
          }
        }
      })

      const updatedDocs = await Promise.all(uploadPromises)
      setDocuments(updatedDocs)
      onDocumentsChange?.(updatedDocs)
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => {
      if (type === 'image/*') {
        acc['image/jpeg'] = ['.jpg', '.jpeg']
        acc['image/png'] = ['.png']
        acc['image/webp'] = ['.webp']
      } else if (type === 'application/pdf') {
        acc['application/pdf'] = ['.pdf']
      }
      return acc
    }, {} as Record<string, string[]>),
    maxSize,
    maxFiles: maxFiles - documents.length,
  })

  const getDocumentIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return (
        <img
          src={URL.createObjectURL(file)}
          alt={file.name}
          className="w-full h-full object-cover rounded"
        />
      )
    } else if (file.type === 'application/pdf') {
      return (
        <div className="flex items-center justify-center w-full h-full bg-red-50 rounded">
          <File className="w-8 h-8 text-red-500" />
        </div>
      )
    }
    return (
      <div className="flex items-center justify-center w-full h-full bg-gray-50 rounded">
        <File className="w-8 h-8 text-gray-500" />
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* Upload Area */}
      {documents.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400 bg-white'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            {isDragActive ? 'Drop files here' : 'Upload documents'}
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop files here, or click to select files
          </p>
          <p className="text-xs text-gray-400">
            Accepted formats: Images (JPG, PNG, WebP) and PDF (Max {Math.round(maxSize / 1024 / 1024)}MB)
          </p>
        </div>
      )}

      {/* Document Grid */}
      {documents.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Documents ({documents.length}/{maxFiles})
            </h3>
            {!documents.every(doc => doc.uploaded) && (
              <button
                onClick={uploadDocuments}
                disabled={isUploading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload All
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc, index) => (
              <div
                key={index}
                className="relative border rounded-lg overflow-hidden bg-white shadow-sm"
              >
                {/* Document Preview */}
                <div className="aspect-[3/4] bg-gray-50">
                  {getDocumentIcon(doc.file)}
                </div>

                {/* Document Info */}
                <div className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {doc.file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(doc.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => removeDocument(index)}
                      className="ml-2 p-1 text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Status */}
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-xs">
                      {doc.error ? (
                        <>
                          <AlertCircle className="w-3 h-3 text-red-500 mr-1" />
                          <span className="text-red-500">{doc.error}</span>
                        </>
                      ) : doc.uploaded ? (
                        <>
                          <Check className="w-3 h-3 text-green-500 mr-1" />
                          <span className="text-green-500">
                            {doc.ocrProcessed ? 'OCR Processed' : 'Uploaded'}
                          </span>
                        </>
                      ) : isUploading ? (
                        <>
                          <Loader2 className="w-3 h-3 text-blue-500 mr-1 animate-spin" />
                          <span className="text-blue-500">Uploading...</span>
                        </>
                      ) : (
                        <span className="text-gray-500">Ready to upload</span>
                      )}
                    </div>

                    {/* OCR Confidence Score */}
                    {doc.ocrProcessed && doc.ocrData && (
                      <div className="flex items-center text-xs">
                        <span className="text-gray-600 mr-1">Confidence:</span>
                        <span className={`font-medium ${
                          doc.ocrData.confidence >= 0.9 ? 'text-green-600' :
                          doc.ocrData.confidence >= 0.7 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {(doc.ocrData.confidence * 100).toFixed(1)}%
                        </span>
                        {doc.ocrData.processingTime && (
                          <span className="text-gray-500 ml-2">
                            ({doc.ocrData.processingTime}ms)
                          </span>
                        )}
                      </div>
                    )}

                    {/* OCR Warnings */}
                    {doc.ocrData?.warnings && doc.ocrData.warnings.length > 0 && (
                      <div className="text-xs">
                        {doc.ocrData.warnings.map((warning, index) => (
                          <div key={index} className="flex items-start text-yellow-600">
                            <AlertCircle className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                            <span>{warning}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Document Type */}
                    {doc.ocrProcessed && doc.ocrData?.documentType && (
                      <div className="flex items-center text-xs">
                        <span className="text-gray-600 mr-1">Type:</span>
                        <span className="text-blue-600 font-medium capitalize">
                          {doc.ocrData.documentType}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Document Guidelines:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Upload clear, high-quality documents</li>
          <li>• Ensure all text is readable and not blurry</li>
          <li>• Use good lighting when taking photos</li>
          <li>• Make sure all corners of the document are visible</li>
          <li>• PDF files should be searchable (not scanned images)</li>
          <li>• For passports, include the photo page and any MRZ (machine-readable) area</li>
        </ul>

        <div className="mt-3 pt-3 border-t border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-1">OCR Processing:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Automatic text extraction using advanced OCR technology</li>
            <li>• Specialized passport field detection and parsing</li>
            <li>• Confidence scoring to verify extraction quality</li>
            <li>• Processing time: typically 2-5 seconds per document</li>
            <li>• GPU acceleration enabled for faster processing</li>
          </ul>
        </div>
      </div>
    </div>
  )
}