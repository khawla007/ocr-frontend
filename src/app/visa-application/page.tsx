'use client'

// Force dynamic rendering for useSearchParams
export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import SimpleHeader from '@/components/atlys/SimpleHeader'

interface PassportData {
  front?: any
  back?: any
  processingComplete?: boolean
}

interface FormData {
  // Personal Information
  firstName: string
  lastName: string
  dateOfBirth: string
  placeOfBirth: string
  nationality: string
  gender: string

  // Passport Information
  passportNumber: string
  passportIssueDate: string
  passportExpiryDate: string
  passportIssuingAuthority: string
  fatherName: string
  motherName: string

  // Contact Information
  email: string
  phone: string
  address: string
  city: string
  state: string
  country: string
  postalCode: string

  // Travel Information
  travelDate: string
  returnDate: string
  purposeOfVisit: string

  // Additional Information
  occupation: string
  employer: string
  maritalStatus: string
}

// Comprehensive country list with flags for visa destinations
const countryDetails: Record<string, any> = {
  // North America
  usa: { name: 'United States', flag: '🇺🇸' },
  canada: { name: 'Canada', flag: '🇨🇦' },
  mexico: { name: 'Mexico', flag: '🇲🇽' },
  
  // Europe
  uk: { name: 'United Kingdom', flag: '🇬🇧' },
  germany: { name: 'Germany', flag: '🇩🇪' },
  france: { name: 'France', flag: '🇫🇷' },
  italy: { name: 'Italy', flag: '🇮🇹' },
  spain: { name: 'Spain', flag: '🇪🇸' },
  netherlands: { name: 'Netherlands', flag: '🇳🇱' },
  switzerland: { name: 'Switzerland', flag: '🇨🇭' },
  sweden: { name: 'Sweden', flag: '🇸🇪' },
  norway: { name: 'Norway', flag: '🇳🇴' },
  denmark: { name: 'Denmark', flag: '🇩🇰' },
  finland: { name: 'Finland', flag: '🇫🇮' },
  portugal: { name: 'Portugal', flag: '🇵🇹' },
  greece: { name: 'Greece', flag: '🇬🇷' },
  ireland: { name: 'Ireland', flag: '🇮🇪' },
  austria: { name: 'Austria', flag: '🇦🇹' },
  belgium: { name: 'Belgium', flag: '🇧🇪' },
  poland: { name: 'Poland', flag: '🇵🇱' },
  czech: { name: 'Czech Republic', flag: '🇨🇿' },
  hungary: { name: 'Hungary', flag: '🇭🇺' },
  
  // Asia
  japan: { name: 'Japan', flag: '🇯🇵' },
  singapore: { name: 'Singapore', flag: '🇸🇬' },
  south_korea: { name: 'South Korea', flag: '🇰🇷' },
  india: { name: 'India', flag: '🇮🇳' },
  thailand: { name: 'Thailand', flag: '🇹🇭' },
  malaysia: { name: 'Malaysia', flag: '🇲🇾' },
  indonesia: { name: 'Indonesia', flag: '🇮🇩' },
  philippines: { name: 'Philippines', flag: '🇵🇭' },
  vietnam: { name: 'Vietnam', flag: '🇻🇳' },
  hong_kong: { name: 'Hong Kong', flag: '🇭🇰' },
  china: { name: 'China', flag: '🇨🇳' },
  taiwan: { name: 'Taiwan', flag: '🇹🇼' },
  
  // Middle East
  uae: { name: 'United Arab Emirates', flag: '🇦🇪' },
  saudi_arabia: { name: 'Saudi Arabia', flag: '🇸🇦' },
  qatar: { name: 'Qatar', flag: '🇶🇦' },
  kuwait: { name: 'Kuwait', flag: '🇰🇼' },
  israel: { name: 'Israel', flag: '🇮🇱' },
  turkey: { name: 'Turkey', flag: '🇹🇷' },
  
  // Oceania
  australia: { name: 'Australia', flag: '🇦🇺' },
  new_zealand: { name: 'New Zealand', flag: '🇳🇿' },
  fiji: { name: 'Fiji', flag: '🇫🇯' },
  
  // Africa
  south_africa: { name: 'South Africa', flag: '🇿🇦' },
  egypt: { name: 'Egypt', flag: '🇪🇬' },
  morocco: { name: 'Morocco', flag: '🇲🇦' },
  kenya: { name: 'Kenya', flag: '🇰🇪' },
  nigeria: { name: 'Nigeria', flag: '🇳🇬' },
  
  // South America
  brazil: { name: 'Brazil', flag: '🇧🇷' },
  argentina: { name: 'Argentina', flag: '🇦🇷' },
  chile: { name: 'Chile', flag: '🇨🇱' },
  colombia: { name: 'Colombia', flag: '🇨🇴' },
  peru: { name: 'Peru', flag: '🇵🇪' },
}

// Helper function to get country details from country name or code
function getCountryDetails(input: string): { name: string; flag: string } | null {
  if (!input) return null
  
  const normalizedInput = input.toLowerCase().trim().replace(/[^a-z]/g, '')
  
  // Direct lookup
  for (const [key, value] of Object.entries(countryDetails)) {
    const normalizedKey = key.replace(/_/g, '')
    if (normalizedKey === normalizedInput || value.name.toLowerCase().replace(/[^a-z]/g, '') === normalizedInput) {
      return value
    }
  }
  
  // Fallback for countries not in list - return generic info
  return {
    name: input.charAt(0).toUpperCase() + input.slice(1),
    flag: '🌍'
  }
}

export default function VisaApplicationPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const countryId = searchParams.get('country')
  const passportScanned = searchParams.get('passportScanned') === 'true'

  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    // Personal Information
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: '',
    gender: '',

    // Passport Information
    passportNumber: '',
    passportIssueDate: '',
    passportExpiryDate: '',
    passportIssuingAuthority: '',
    fatherName: '',
    motherName: '',

    // Contact Information
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',

    // Travel Information
    travelDate: '',
    returnDate: '',
    purposeOfVisit: '',

    // Additional Information
    occupation: '',
    employer: '',
    maritalStatus: ''
  })

  const [passportData, setPassportData] = useState<PassportData | null>(null)
  const [fieldConfidences, setFieldConfidences] = useState<Record<string, number>>({})

  useEffect(() => {
    if (passportScanned && passportData === null) {
      // Get real passport data from localStorage
      let storedPassportData = null
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('passportOCRData')
        if (stored) {
          try {
            storedPassportData = JSON.parse(stored)
          } catch (error) {
            console.error('Error parsing passport data:', error)
          }
        }
      }

      if (storedPassportData) {
        setPassportData(storedPassportData)

        // Extract confidence scores for each field
        const confidences: Record<string, number> = {};
        if (storedPassportData.front?.confidences) {
          Object.entries(storedPassportData.front.confidences).forEach(([key, value]: [string, any]) => {
            confidences[key] = (value as any).confidence || 0;
          });
        }
        setFieldConfidences(confidences);
        console.log('Field confidences:', confidences);

        // Auto-fill form with real passport data
        // The OCR data structure depends on your OCR service response
        // Fix data access path: storedPassportData.front IS the ocrData object
        const frontFields = storedPassportData.front?.fields || storedPassportData.front?.result?.ocrData?.fields;
        const backFields = storedPassportData.back?.fields || storedPassportData.back?.result?.ocrData?.fields;

        if (frontFields || backFields) {
          // Smart merge: Don't let null/empty values from back side overwrite valid front side data
          const fields = { ...(frontFields || {}) };
          if (backFields) {
            Object.keys(backFields).forEach(key => {
              if (backFields[key]) {
                fields[key] = backFields[key];
              }
            });
          }
          console.log('Merged OCR Fields:', fields);
          console.log('>>> DEBUG fields.place_of_birth:', fields.place_of_birth);
          console.log('>>> DEBUG fields.nationality:', fields.nationality);

          // Try to extract data from OCR fields
          const extractedData = {
            name: fields.name || fields.fullName || fields.holder_name || fields.full_name || '',
            dateOfBirth: fields.dateOfBirth || fields.birth_date || fields.dob || fields.date_of_birth || '',
            placeOfBirth: fields.placeOfBirth || fields.birth_place || fields.place_of_birth || '',
            nationality: fields.nationality || fields.nationality_code || '',
            gender: fields.gender || fields.sex || '',
            passportNumber: fields.passportNumber || fields.document_number || fields.doc_no || '',
            issueDate: fields.issueDate || fields.issuing_date || fields.date_of_issue || '',
            expiryDate: fields.expiryDate || fields.expiration_date || fields.date_of_expiry || '',
            issuingAuthority: fields.issuingAuthority || fields.authority || fields.issuing_country || fields.issuing_authority || '',
            // Back side fields
            fatherName: fields.fatherName || fields.father_name || '',
            motherName: fields.motherName || fields.mother_name || '',
            address: fields.address || '',
            postalCode: fields.pin_code || fields.postal_code || '',
            city: fields.city || '',
            state: fields.state || '',
            country: fields.country || ''
          }

          console.log('Extracted Data for Form:', extractedData);
          console.log('>>> CRITICAL: extractedData.issueDate value:', extractedData.issueDate);
          console.log('>>> About to set passportIssueDate to:', extractedData.issueDate || '(empty)');

          setFormData(prev => ({
            ...prev,
            firstName: extractedData.name?.split(' ')[0] || '',
            lastName: extractedData.name?.split(' ').slice(1).join(' ') || '',
            dateOfBirth: extractedData.dateOfBirth || '',
            placeOfBirth: extractedData.placeOfBirth || '',
            nationality: extractedData.nationality || '',
            gender: (extractedData.gender.toUpperCase() === 'M' || extractedData.gender.toUpperCase() === 'MALE') ? 'male' :
              (extractedData.gender.toUpperCase() === 'F' || extractedData.gender.toUpperCase() === 'FEMALE') ? 'female' : '',
            passportNumber: extractedData.passportNumber || '',
            passportIssueDate: extractedData.issueDate || '',
            passportExpiryDate: extractedData.expiryDate || '',
            passportIssuingAuthority: extractedData.issuingAuthority || '',
            fatherName: extractedData.fatherName || prev.fatherName,
            motherName: extractedData.motherName || prev.motherName,
            address: extractedData.address || prev.address,
            postalCode: extractedData.postalCode || prev.postalCode,
            city: extractedData.city || prev.city,
            state: extractedData.state || prev.state,
            country: extractedData.country || prev.country
          }))

          // Verify the form data was set correctly
          setTimeout(() => {
            console.log('>>> VERIFICATION: Form data after setState');
            console.log('>>> passportIssueDate in formData:', formData.passportIssueDate);
          }, 100);
        } else {
          console.log('OCR data structure:', storedPassportData)
          console.log('No OCR fields found in passport data')
        }
      } else {
        console.log('No passport data found in localStorage')
      }
    }
  }, [passportScanned, passportData])

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Helper function to check if field has low confidence
  const getConfidenceWarning = (fieldName: string): { hasWarning: boolean; message: string } => {
    const fieldMapping: Record<string, string> = {
      'firstName': 'given_name',
      'lastName': 'surname',
      'dateOfBirth': 'date_of_birth',
      'placeOfBirth': 'place_of_birth',
      'nationality': 'nationality',
      'passportNumber': 'document_number',
      'passportIssueDate': 'date_of_issue',
      'passportExpiryDate': 'date_of_expiry',
      'passportIssuingAuthority': 'issuing_country'
    }

    const ocrField = fieldMapping[fieldName]
    if (!ocrField || !fieldConfidences[ocrField]) {
      return { hasWarning: false, message: '' }
    }

    const confidence = fieldConfidences[ocrField]
    if (confidence < 0.7) {
      return {
        hasWarning: true,
        message: `⚠️ Low confidence (${Math.round(confidence * 100)}%) - Please verify this field`
      }
    } else if (confidence < 0.9) {
      return {
        hasWarning: true,
        message: `ℹ️ Medium confidence (${Math.round(confidence * 100)}%) - Please review`
      }
    }

    return { hasWarning: false, message: '' }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
    // Here you would typically submit the data to your backend
    alert('Visa application submitted successfully!')
  }

  const country = countryDetails[countryId || '']

  if (!country) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SimpleHeader />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Country Not Found</h1>
            <p className="text-xl text-gray-600 mb-8">
              The country you're applying for doesn't exist or isn't available yet.
            </p>
            <button
              onClick={() => router.push('/countries')}
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Back to Countries
            </button>
          </div>
        </div>
      </div>
    )
  }

  const totalSteps = 4

  return (
    <div className="min-h-screen bg-gray-50">
      <SimpleHeader />

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center mb-6">
            <span className="text-6xl mr-6">{country.flag}</span>
            <div>
              <h1 className="text-3xl font-bold mb-2">Visa Application for {country.name}</h1>
              <p className="opacity-90">
                {passportScanned ? 'Passport scanned! Please review and complete your application' : 'Complete your visa application form'}
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mt-8">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step <= currentStep
                    ? 'bg-white text-blue-600'
                    : 'bg-blue-500 text-white'
                    }`}
                >
                  {step}
                </div>
                {step < totalSteps && (
                  <div
                    className={`w-16 h-1 ${step < currentStep ? 'bg-white' : 'bg-blue-500'
                      }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded mb-4 text-sm font-mono">
                TEST ID: visa-application/page.tsx - STEP 1
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Place of Birth *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.placeOfBirth}
                    onChange={(e) => handleInputChange('placeOfBirth', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                  {getConfidenceWarning('placeOfBirth').hasWarning && (
                    <p className={`text-xs mt-1 ${getConfidenceWarning('placeOfBirth').message.includes('Low') ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {getConfidenceWarning('placeOfBirth').message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nationality *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                  {getConfidenceWarning('nationality').hasWarning && (
                    <p className={`text-xs mt-1 ${getConfidenceWarning('nationality').message.includes('Low') ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {getConfidenceWarning('nationality').message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender *
                  </label>
                  <select
                    required
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  type="button"
                  onClick={() => router.push(`/countries/${countryId}`)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Passport Information */}
          {currentStep === 2 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded mb-4 text-sm font-mono">
                TEST ID: visa-application/page.tsx - STEP 2 (Passport)
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Passport Information</h2>

              {passportScanned && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-2 text-green-700">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium">Passport data extracted successfully!</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">Please verify the information below</p>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Passport Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.passportNumber}
                    onChange={(e) => handleInputChange('passportNumber', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                  {getConfidenceWarning('passportNumber').hasWarning && (
                    <p className={`text-xs mt-1 ${getConfidenceWarning('passportNumber').message.includes('Low') ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {getConfidenceWarning('passportNumber').message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.passportIssueDate}
                    onChange={(e) => handleInputChange('passportIssueDate', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                  {getConfidenceWarning('passportIssueDate').hasWarning && (
                    <p className={`text-xs mt-1 ${getConfidenceWarning('passportIssueDate').message.includes('Low') ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {getConfidenceWarning('passportIssueDate').message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.passportExpiryDate}
                    onChange={(e) => handleInputChange('passportExpiryDate', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                  {getConfidenceWarning('passportExpiryDate').hasWarning && (
                    <p className={`text-xs mt-1 ${getConfidenceWarning('passportExpiryDate').message.includes('Low') ? 'text-yellow-600' : 'text-blue-600'}`}>
                      {getConfidenceWarning('passportExpiryDate').message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Issuing Authority *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.passportIssuingAuthority}
                    onChange={(e) => handleInputChange('passportIssuingAuthority', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Father's Name
                  </label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) => handleInputChange('fatherName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mother's Name
                  </label>
                  <input
                    type="text"
                    value={formData.motherName}
                    onChange={(e) => handleInputChange('motherName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Contact Information */}
          {currentStep === 3 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded mb-4 text-sm font-mono">
                TEST ID: visa-application/page.tsx - STEP 3 (Contact)
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State/Province *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Travel & Additional Information */}
          {currentStep === 4 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Travel & Additional Information</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Intended Travel Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.travelDate}
                    onChange={(e) => handleInputChange('travelDate', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Intended Return Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.returnDate}
                    onChange={(e) => handleInputChange('returnDate', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Purpose of Visit *
                  </label>
                  <select
                    required
                    value={formData.purposeOfVisit}
                    onChange={(e) => handleInputChange('purposeOfVisit', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  >
                    <option value="">Select Purpose</option>
                    <option value="tourism">Tourism</option>
                    <option value="business">Business</option>
                    <option value="study">Study</option>
                    <option value="medical">Medical</option>
                    <option value="family">Family Visit</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Occupation *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employer *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.employer}
                    onChange={(e) => handleInputChange('employer', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Marital Status *
                  </label>
                  <select
                    required
                    value={formData.maritalStatus}
                    onChange={(e) => handleInputChange('maritalStatus', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900"
                  >
                    <option value="">Select Status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  Previous
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Submit Application
                </button>
              </div>
            </div>
          )}
        </form>
      </div >
    </div >
  )
}