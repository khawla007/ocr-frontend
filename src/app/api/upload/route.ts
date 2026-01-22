import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // This should be set in environment variables
)

// Helper function to get client IP from request headers
function getClientIp(request: NextRequest): string {
  // Check various headers in order of preference
  const forwardedFor = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const cfConnectingIp = request.headers.get('cf-connecting-ip')

  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwardedFor.split(',')[0].trim()
  }

  if (realIp) {
    return realIp
  }

  if (cfConnectingIp) {
    return cfConnectingIp
  }

  return 'unknown'
}

export async function POST(request: NextRequest) {
  try {
    // Get auth token from request
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]

    // Verify user session with Supabase
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid authentication token' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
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

    // Get user from session (this would need authentication middleware)
    // For now, we'll skip this but in production you'd want to validate the user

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

    // Real OCR processing with Python OCR service
    let ocrData = null
    let ocrProcessed = false

    try {
      // Determine if this is a passport document
      const isPassport = type === 'passport' ||
        file.name.toLowerCase().includes('passport') ||
        file.name.toLowerCase().includes('pass')

      // Prepare file for OCR service
      const ocrFormData = new FormData()
      ocrFormData.append('file', file)

      // Call OCR service
      const ocrServiceUrl = process.env.OCR_SERVICE_URL || 'http://localhost:8001'
      const ocrEndpoint = isPassport ? '/ocr/passport' : '/ocr/process'

      const ocrResponse = await fetch(`${ocrServiceUrl}${ocrEndpoint}`, {
        method: 'POST',
        body: ocrFormData,
        // Don't set Content-Type header for FormData
      })

      if (!ocrResponse.ok) {
        const errorData = await ocrResponse.json().catch(() => ({}))
        console.error('OCR service error:', errorData.error || 'Unknown error')
        // Continue without OCR data but mark as attempted
      } else {
        const ocrResult = await ocrResponse.json()

        if (ocrResult.success) {
          ocrProcessed = true

          if (isPassport && ocrResult.passport_data) {
            // Passport-specific processing
            ocrData = {
              documentType: 'passport',
              extractedText: ocrResult.ocr_text || '',
              confidence: ocrResult.confidence_score || 0,
              fields: ocrResult.passport_data,
              mrzData: ocrResult.mrz_data,
              processingTime: ocrResult.processing_time_ms,
              warnings: ocrResult.warnings || []
            }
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
        } else {
          console.error('OCR processing failed:', ocrResult.message)
        }
      }
    } catch (ocrError) {
      console.error('OCR processing error:', ocrError)
      // Continue without OCR data but don't fail the upload
    }

    // Store file metadata in database with user association
    const fileMetadata = {
      originalName: file.name,
      filename,
      type: file.type,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      ocrProcessed,
      ocrData,
      userId: user.id,
      userEmail: user.email
    }

    // Save document record to Supabase
    try {
      const { data: documentRecord, error: dbError } = await supabase
        .from('documents')
        .insert([
          {
            user_id: user.id,
            original_filename: file.name,
            stored_filename: filename,
            file_type: file.type,
            file_size: file.size,
            document_type: type || 'document',
            ocr_processed: ocrProcessed,
            ocr_data: ocrData,
            upload_ip: getClientIp(request),
            created_at: new Date().toISOString()
          }
        ])
        .select()
        .single()

      if (dbError) {
        console.error('Database save error:', dbError)
        // Continue but log the error
      } else {
        console.log('Document saved to database:', documentRecord)
      }
    } catch (dbError) {
      console.error('Database operation failed:', dbError)
      // Continue but don't fail the upload
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      file: fileMetadata,
      ocrProcessed,
      ocrData
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}