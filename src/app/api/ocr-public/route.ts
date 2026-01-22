import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Field priorities for enhanced OCR processing
const DEFAULT_FIELD_PRIORITIES = {
  surname: { priority: 1, source_preference: ['mrz', 'ocr', 'vision'] },
  given_names: { priority: 2, source_preference: ['mrz', 'ocr', 'vision'] },
  passport_number: { priority: 3, source_preference: ['mrz', 'ocr', 'vision'] },
  date_of_birth: { priority: 4, source_preference: ['mrz', 'ocr', 'vision'] },
  nationality: { priority: 5, source_preference: ['mrz', 'ocr', 'vision'] },
  date_of_expiry: { priority: 6, source_preference: ['mrz', 'ocr', 'vision'] },
  place_of_birth: { priority: 7, source_preference: ['mrz', 'ocr', 'vision'] },
  date_of_issue: { priority: 8, source_preference: ['mrz', 'ocr', 'vision'] },
  sex: { priority: 9, source_preference: ['mrz', 'ocr', 'vision'] }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string
    const enhancedOCR = formData.get('enhanced_ocr') !== 'false' // Default to true
    const testError = formData.get('test_error') === 'true' // For testing
    const testLowConfidence = formData.get('test_low_confidence') === 'true' // For testing

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Handle test scenarios
    if (testError) {
      return NextResponse.json({
        error: 'Failed to process passport image',
        message: 'Could not detect passport in the image. Please ensure the image is clear and the passport is fully visible.'
      }, { status: 400 })
    }

    if (testLowConfidence) {
      const mockLowConfidenceResponse = {
        document_type: 'passport',
        fields: {
          surname: { value: 'SMITH', confidence: 0.95, source: 'mrz' },
          given_names: { value: 'JOHN DOE', confidence: 0.92, source: 'mrz' },
          passport_number: { value: 'P123456789', confidence: 0.98, source: 'mrz' },
          nationality: { value: 'CAN', confidence: 0.96, source: 'mrz' },
          date_of_birth: { value: '1990-01-01', confidence: 0.94, source: 'mrz' },
          sex: { value: 'M', confidence: 0.99, source: 'mrz' },
          place_of_birth: { value: 'TORONTO', confidence: 0.45, source: 'ocr' },
          date_of_issue: { value: '2020-01-01', confidence: 0.42, source: 'ocr' },
          date_of_expiry: { value: '2030-01-01', confidence: 0.97, source: 'mrz' },
        },
        mrz: {
          type: 'P',
          country_code: 'CAN',
          surname: 'SMITH',
          given_names: 'JOHN DOE',
          passport_number: 'P123456789',
          passport_number_check_digit: '1',
          nationality: 'CAN',
          date_of_birth: '900101',
          date_of_birth_check_digit: '1',
          sex: 'M',
          date_of_expiry: '300101',
          date_of_expiry_check_digit: '1',
          personal_number: '',
          personal_number_check_digit: '<',
          final_check_digit: '1',
        },
        quality_metrics: {
          overall_confidence: 0.72,
          fields_extracted: 9,
          fields_confident: 5,
          mrz_available: true,
          mrz_confidence: 0.96,
          ocr_confidence: 0.68,
          validation_used: true,
        },
        validation_info: {
          engines_used: {
            mrz: 'passport_mrz',
            ocr: 'tesseract',
            vision: 'google_vision',
          },
          validation_applied: true,
          validation_rules: {
            passport_number: true,
            date_format: true,
            mrz_checksum: true,
          },
        },
        processing_time: 2.34,
      }
      return NextResponse.json(mockLowConfidenceResponse)
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large' }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = join(process.cwd(), 'uploads')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 8)
    const fileExtension = file.name.split('.').pop()
    const filename = `${timestamp}_${randomString}.${fileExtension}`
    const filepath = join(uploadsDir, filename)

    // Save file to filesystem
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Enhanced OCR processing
    let ocrData = null
    let ocrProcessed = false

    try {
      // Determine if this is a passport document
      const isPassport = type === 'passport' ||
        file.name.toLowerCase().includes('passport') ||
        file.name.toLowerCase().includes('pass')

      if (enhancedOCR && isPassport) {
        // Use enhanced OCR service for passports
        const enhancedOCRFormData = new FormData()
        enhancedOCRFormData.append('file', file)
        enhancedOCRFormData.append('enable_validation', 'true')
        enhancedOCRFormData.append('field_priorities', JSON.stringify(DEFAULT_FIELD_PRIORITIES))

        const ocrServiceUrl = process.env.OCR_SERVICE_URL || 'http://localhost:8001'
        const enhancedEndpoint = '/enhanced-ocr/process-passport'

        console.log(`Calling enhanced OCR service: ${ocrServiceUrl}${enhancedEndpoint}`)

        const enhancedResponse = await fetch(`${ocrServiceUrl}${enhancedEndpoint}`, {
          method: 'POST',
          body: enhancedOCRFormData,
        })

        if (enhancedResponse.ok) {
          const enhancedResult = await enhancedResponse.json()
          console.log('Enhanced OCR service response:', enhancedResult)

          // Convert enhanced OCR result to backward-compatible format
          ocrData = convertEnhancedOCRToLegacyFormat(enhancedResult)
          ocrProcessed = true

          // Return enhanced OCR result directly
          return NextResponse.json(enhancedResult)
        } else {
          const errorData = await enhancedResponse.json().catch(() => ({}))
          console.error('Enhanced OCR service error:', errorData.error || 'Unknown error')

          // Fall back to regular OCR if enhanced fails
          console.log('Falling back to regular OCR service...')
        }
      }

      // Regular OCR processing (fallback or for non-passports)
      const ocrFormData = new FormData()
      ocrFormData.append('file', file)
      ocrFormData.append('type', type || 'document')

      const ocrServiceUrl = process.env.OCR_SERVICE_URL || 'http://localhost:8001'
      const ocrEndpoint = isPassport ? '/ocr/passport' : '/ocr/process'

      console.log(`Calling OCR service: ${ocrServiceUrl}${ocrEndpoint}`)

      const ocrResponse = await fetch(`${ocrServiceUrl}${ocrEndpoint}`, {
        method: 'POST',
        body: ocrFormData,
      })

      if (!ocrResponse.ok) {
        const errorData = await ocrResponse.json().catch(() => ({}))
        console.error('OCR service error:', errorData.error || 'Unknown error')
        return NextResponse.json({
          error: 'OCR service error',
          details: errorData.error || 'Unknown error'
        }, { status: 500 })
      } else {
        const ocrResult = await ocrResponse.json()
        console.log('OCR service response:', ocrResult)

        if (ocrResult.success || ocrResult.data) {
          ocrProcessed = true

          if (isPassport && ocrResult.passport_data) {
            // Convert regular passport OCR to enhanced format for consistency
            ocrData = convertRegularPassportOCRToEnhanced(ocrResult)
          } else if (ocrResult.data) {
            // General document processing
            ocrData = {
              documentType: 'document',
              extractedText: ocrResult.data.full_text || '',
              confidence: ocrResult.data.average_confidence || 0,
              fields: {
                textBlocks: ocrResult.data.text_blocks || [],
                confidenceScores: ocrResult.data.confidence_scores || []
              },
              processingDevice: ocrResult.data.processing_device || 'cpu',
              processingTime: ocrResult.processing_time_ms
            }
          }

          return NextResponse.json(ocrData)
        } else {
          console.error('OCR processing failed:', ocrResult.message)
          return NextResponse.json({
            error: 'OCR processing failed',
            details: ocrResult.message
          }, { status: 500 })
        }
      }
    } catch (ocrError) {
      console.error('OCR processing error:', ocrError)
      return NextResponse.json({
        error: 'OCR processing error',
        details: ocrError instanceof Error ? ocrError.message : 'Unknown error'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to process file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// Helper function to convert enhanced OCR result to legacy format
function convertEnhancedOCRToLegacyFormat(enhancedResult: any) {
  return {
    success: true,
    message: 'Enhanced OCR processing completed successfully',
    ocrData: {
      documentType: enhancedResult.document_type,
      extractedText: Object.values(enhancedResult.fields || {})
        .map((field: any) => field.value)
        .join(' '),
      confidence: enhancedResult.quality_metrics?.overall_confidence || 0,
      fields: enhancedResult.fields,
      mrzData: enhancedResult.mrz,
      processingTime: enhancedResult.processing_time * 1000, // Convert to milliseconds
      warnings: [],
      qualityMetrics: enhancedResult.quality_metrics,
      validationInfo: enhancedResult.validation_info
    }
  }
}

// Helper function to convert regular passport OCR to enhanced format
function convertRegularPassportOCRToEnhanced(regularResult: any) {
  const fields = regularResult.passport_data || {}
  const enhancedFields: any = {}

  // Convert regular fields to enhanced format with confidence and source
  Object.entries(fields).forEach(([key, value]) => {
    enhancedFields[key] = {
      value: value,
      confidence: 0.8, // Default confidence for regular OCR
      source: 'ocr'
    }
  })

  return {
    document_type: 'passport',
    fields: enhancedFields,
    mrz: regularResult.mrz_data || null,
    quality_metrics: {
      overall_confidence: regularResult.confidence_score || 0.8,
      fields_extracted: Object.keys(fields).length,
      fields_confident: Object.keys(fields).length,
      mrz_available: !!regularResult.mrz_data,
      mrz_confidence: regularResult.mrz_data ? 0.9 : 0,
      ocr_confidence: regularResult.confidence_score || 0.8,
      validation_used: false
    },
    validation_info: {
      engines_used: {
        ocr: 'tesseract',
        mrz: regularResult.mrz_data ? 'passport_mrz' : null
      },
      validation_applied: false,
      validation_rules: {}
    },
    processing_time: (regularResult.processing_time_ms || 2000) / 1000
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}

export async function PUT(request: NextRequest) {
  try {
    const { fields } = await request.json()

    if (!fields) {
      return NextResponse.json({ error: 'No fields provided for validation' }, { status: 400 })
    }

    // Call enhanced OCR validation endpoint
    const ocrServiceUrl = process.env.OCR_SERVICE_URL || 'http://localhost:8001'
    const validationEndpoint = '/enhanced-ocr/validate-result'

    const validationResponse = await fetch(`${ocrServiceUrl}${validationEndpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    })

    if (!validationResponse.ok) {
      const errorData = await validationResponse.json().catch(() => ({}))
      console.error('Validation service error:', errorData.error || 'Unknown error')
      return NextResponse.json({
        error: 'Validation service error',
        details: errorData.error || 'Unknown error'
      }, { status: 500 })
    }

    const validationResult = await validationResponse.json()
    return NextResponse.json(validationResult)

  } catch (error) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { error: 'Failed to validate OCR result', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}